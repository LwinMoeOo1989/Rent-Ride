// bookingDB.js – CRUD helpers for the Bookings collection
const { MongoClient, ObjectId } = require('mongodb');

const dbUrl =
  process.env.DB_URL ||
  'mongodb+srv://lwinmoeoose:PNAIVVz4nwifx3Pv@cluster0.utxbc.mongodb.net/CapStone';

let db;

/* ─────────────────────────── CONNECTION ─────────────────────────── */
async function connect2db() {
  if (db) return db;
  const client = new MongoClient(dbUrl);
  await client.connect();
  db = client.db();
  console.log('Connected to MongoDB (bookingDB.js)');
  return db;
}

/* ─────────────────────────── READ ──────────────────────────────── */
async function getBookingsFromDB(filters = {}) {
  await connect2db();
  
  const query = {};

  
  if (filters.date) {
    const d = filters.date;
    const nextDay = new Date(d);
    nextDay.setDate(nextDay.getDate() + 1);
  
    const next = nextDay.toISOString().slice(0, 10);
  
    query.Date = { $gte: d, $lt: next };  
  }
  if (filters.status) query.Status = filters.status;
  if (filters.employee) query.AssignUser = new ObjectId(filters.employee);

  const cursor = db.collection('Bookings').find(query);
  if (filters.offset !== undefined) cursor.skip(filters.offset);
  if (filters.limit !== undefined) cursor.limit(filters.limit);
  return cursor.toArray();
}

/* ─────────────────────────── CREATE ────────────────────────────── */
async function insertDBBooking(booking) {
  await connect2db();

  const requiredFields = ['Date', 'Requestor', 'EndDestinationID', 'VehicleType'];
  for (const field of requiredFields) {
    if (!booking[field]) throw new Error(`${field} is required.`);
  }

  booking.Requestor = new ObjectId(booking.Requestor);
  booking.EndDestinationID = new ObjectId(booking.EndDestinationID);
  if (booking.AssignUser) booking.AssignUser = new ObjectId(booking.AssignUser);
  if (booking.Approver) {
    booking.Approver = new ObjectId(booking.Approver);
    await assertIsAdmin(booking.Approver);
  }

  booking.Status = booking.Status || 'PENDING';
  booking.Price = await computePrice(booking);
  booking.WholeDay = !!booking.WholeDay;

  const { insertedId } = await db.collection('Bookings').insertOne(booking);
  console.log('Booking inserted with _id:', insertedId);

  return {
    ...booking,
    id: insertedId.toString(),
  };
}

/* ─────────────────────────── UPDATE ────────────────────────────── */
async function updateBooking(bookingId, changes) {
  await connect2db();

  const query = { _id: new ObjectId(bookingId) };

  if (changes.Approver) await assertIsAdmin(changes.Approver);

  ['Requestor', 'EndDestinationID', 'AssignUser', 'Approver'].forEach(f => {
    if (changes[f]) changes[f] = new ObjectId(changes[f]);
  });

  const priceKeys = ['StartTime', 'EndTime', 'WholeDay', 'EndDestinationID', 'VehicleType'];
  if (priceKeys.some(k => k in changes)) {
    const original = await db.collection('Bookings').findOne(query);
    const merged = { ...original, ...changes };
    changes.Price = await computePrice(merged);
  }

  const { value: updated } = await db.collection('Bookings').findOneAndUpdate(
    query,
    { $set: changes },
    { returnDocument: 'after' }
  );
  if (!updated) throw new Error('Booking not found or update failed.');

  if (updated.Status === 'APPROVED' && updated.AssignUser) {
    const slotDate = new Date(updated.Date).toISOString().slice(0, 10);
    const slots = expandSlots(updated);

    await db.collection('StaffSlotDuty').updateOne(
      { Date: slotDate, StaffID: updated.AssignUser },
      {
        $set: {
          Date: slotDate,
          StaffID: updated.AssignUser,
          TimeIDs: slots, // Overwrites previous with current slot range
        },
      },
      { upsert: true }
    );
  }

  return updated; 
}
/* ─────────────────────────── DELETE ────────────────────────────── */
/* function toSlotId(timeStr) {
  const [h, m] = timeStr.split(':').map(Number);
  return (h - 9) * 2 + (m === 30 ? 2 : 1);
} 
  
function expandSlots({ StartTime, EndTime, WholeDay }) {
  if (WholeDay) return Array.from({ length: 23 }, (_, i) => i + 1);

  const a = toSlotId(StartTime);
  const b = toSlotId(EndTime);
  return Array.from({ length: b - a + 1 }, (_, i) => a + i);
}*/
function toSlotId(timeStr) {
  const TIME_LABELS = [
    '9:00 AM', '9:30 AM', '10:00 AM', '10:30 AM', '11:00 AM',
    '11:30 AM', '12:00 PM', '12:30 PM', '1:00 PM', '1:30 PM',
    '2:00 PM', '2:30 PM', '3:00 PM', '3:30 PM', '4:00 PM',
    '4:30 PM', '5:00 PM', '5:30 PM', '6:00 PM', '6:30 PM',
    '7:00 PM', '7:30 PM', '8:00 PM'
  ];
  if (!isNaN(timeStr)) return parseInt(timeStr);

  const normalized = timeStr.trim().toUpperCase().replace(/\s+/g, ' ');
  const index = TIME_LABELS.findIndex(t => t === normalized);

  console.log('TimeStr:--', timeStr);
  console.log('Index:--', index);
  return index >= 0 ? index + 1 : -1;
}

function expandSlots({ StartTime, EndTime, WholeDay }) {
  if (WholeDay) return Array.from({ length: 23 }, (_, i) => i + 1);


  const a = toSlotId(StartTime);
  const b = toSlotId(EndTime);

  if (a === -1 || b === -1 || a > b) {
    throw new Error(`Invalid StartTime or EndTime: ${a} → ${b}`);
  }

  return Array.from({ length: b - a + 1 }, (_, i) => a + i);
}

async function deleteBooking(bookingId) {
  await connect2db();

  const _id = new ObjectId(bookingId);
  const colB = db.collection('Bookings');
  const colSD = db.collection('StaffSlotDuty');

  const booking = await colB.findOne({ _id });
  if (!booking) throw new Error('Booking not found.');

  if (booking.AssignUser) {
    const slotDate = new Date(booking.Date).toISOString().slice(0, 10);
    const slots = expandSlots(booking);

    await colSD.deleteMany({
      Date: slotDate,
      StaffID: booking.AssignUser,
      TimeID: { $in: slots },
    });
  }

  const { deletedCount } = await colB.deleteOne({ _id });
  if (!deletedCount) throw new Error('Booking delete failed (race condition?)');

  return { success: true, message: 'Booking and duty-slots deleted.' };
}

/* ─────────────────────────── LOOKUPS ───────────────────────────── */
async function getVehicleTypesFromDB() {
  await connect2db();

  const data = await db
    .collection('HourPricePerVehicle')
    .find({}, { projection: { VehicleType: 1, _id: 0 } })
    .sort({ VehicleType: 1 })
    .toArray();

  return data.map(d => d.VehicleType);
}

function getTimesFromDB() {
  const TIME_IDS = Array.from({ length: 23 }, (_, i) => i + 1);
  const TIME_LABELS = [
    '9:00 AM', '9:30 AM', '10:00 AM', '10:30 AM', '11:00 AM',
    '11:30 AM', '12:00 PM', '12:30 PM', '1:00 PM', '1:30 PM',
    '2:00 PM', '2:30 PM', '3:00 PM', '3:30 PM', '4:00 PM',
    '4:30 PM', '5:00 PM', '5:30 PM', '6:00 PM', '6:30 PM',
    '7:00 PM', '7:30 PM', '8:00 PM'
  ];

  return TIME_IDS.map((id, i) => ({
    id,
    timeDetails: TIME_LABELS[i]
  }));
}

async function getEndDestinationsFromDB() {
  await connect2db();

  const results = await db
    .collection('EndDestinations')
    .find({}, { projection: { Place: 1, Price: 1 } })
    .sort({ Place: 1 })
    .toArray();

  return results.map(doc => ({
    id: doc._id.toString(),
    place: doc.Place,
    price: doc.Price,
  }));
}

/* ─────────────────────────── DROPDOWN DATA ─────────────────────── */
async function getDropdownData() {
  const vehicleTypes = await getVehicleTypesFromDB();
  const statuses = ['PENDING', 'APPROVED', 'REJECTED'];

  return {
    VehicleTypes: vehicleTypes,
    Statuses: statuses
  };
}

/* ─────────────────────────── COMPUTE PRICE ─────────────────────── */
async function computePrice(booking) {
  await connect2db();

  const vehicle = await db
    .collection('HourPricePerVehicle')
    .findOne({ VehicleType: booking.VehicleType });

  const dest = await db
    .collection('EndDestinations')
    .findOne({ _id: booking.EndDestinationID });

  const vehicleRate = vehicle && typeof vehicle.Price === 'number' ? vehicle.Price : 0;
  const destPrice = dest && typeof dest.Price === 'number' ? dest.Price : 0;

  let hours = 0;
  if (booking.WholeDay) {
    hours = 23;
  } else {
    const start = parseInt(booking.StartTime);
    const end = parseInt(booking.EndTime);
    if (!isNaN(start) && !isNaN(end) && end > start) {
      hours = end - start;
    }
  }

  return hours * vehicleRate + destPrice;
}

/* ─────────────────────────── ROLE GUARDS ───────────────────────── */
async function assertIsAdmin(userId) {
  await connect2db();

  const user = await db.collection('Users').findOne(
    { _id: new ObjectId(userId) },
    { projection: { UserType: 1 } }
  );
  if (!user || user.UserType !== 'Admin')
    throw new Error('Approver must be an Admin user.');
}

/* ─────────────────────────── EXPORTS ───────────────────────────── */
module.exports = {
  getBookingsFromDB,
  insertDBBooking,
  updateBooking,
  deleteBooking,
  getVehicleTypesFromDB,
  getTimesFromDB,
  getEndDestinationsFromDB,
  assertIsAdmin,
  getDropdownData
};