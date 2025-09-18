const { MongoClient, ObjectId } = require("mongodb");

const dbUrl =
  process.env.DB_URL ||
  "mongodb+srv://lwinmoeoose:PNAIVVz4nwifx3Pv@cluster0.utxbc.mongodb.net/CapStone";

let db;

async function connect2db() {
  if (db) return db;
  const client = new MongoClient(dbUrl);
  await client.connect();
  db = client.db();
  console.log("Connected to MongoDB (Vehicle Pricing)");

  // Optional but recommended: unique index on VehicleType (case-insensitive)
  try {
    await db.collection("HourPricePerVehicle").createIndex(
      { VehicleType: 1 },
      { unique: true, collation: { locale: "en", strength: 2 } } // strength:2 => case-insensitive
    );
  } catch (e) {
    console.warn("Index ensure warning (VehicleType unique):", e.message);
  }

  return db;
}

/* ------------------------------ helpers ------------------------------ */

function sanitizeVehicle(data = {}) {
  const VehicleType = String(data.VehicleType ?? "").trim();
  const Price = Number(data.Price);
  return { VehicleType, Price };
}

async function findDuplicateType(VehicleType, excludeId = null) {
  const filter = { VehicleType };
  if (excludeId) filter._id = { $ne: new ObjectId(excludeId) };
  return db
    .collection("HourPricePerVehicle")
    .findOne(filter, { collation: { locale: "en", strength: 2 } });
}

/* ------------------------------- READ ALL ------------------------------- */
async function getVehiclePricesFromDB() {
  await connect2db();
  return db.collection("HourPricePerVehicle").find({}).toArray();
}

/* -------------------------------- CREATE -------------------------------- */
async function insertVehiclePrice(data) {
  await connect2db();
  const clean = sanitizeVehicle(data);

  if (!clean.VehicleType) throw new Error("VehicleType is required");
  if (!Number.isFinite(clean.Price) || clean.Price < 0)
    throw new Error("Price must be a non-negative number");

  const existing = await findDuplicateType(clean.VehicleType);
  if (existing) {
    throw new Error(
      `Vehicle type '${clean.VehicleType}' already exists. Please update it instead.`
    );
  }

  const result = await db.collection("HourPricePerVehicle").insertOne(clean);
  return { ...clean, _id: result.insertedId };
}

/* -------------------------------- UPDATE -------------------------------- */
async function updateVehiclePrice(id, changes) {
  await connect2db();
  const clean = sanitizeVehicle(changes);

  // Build $set only for provided fields
  const $set = {};
  if (changes.VehicleType !== undefined) {
    if (!clean.VehicleType) throw new Error("VehicleType cannot be empty");
    const dup = await findDuplicateType(clean.VehicleType, id);
    if (dup) {
      throw new Error(
        `Vehicle type '${clean.VehicleType}' already exists. Choose a different name.`
      );
    }
    $set.VehicleType = clean.VehicleType;
  }
  if (changes.Price !== undefined) {
    if (!Number.isFinite(clean.Price) || clean.Price < 0)
      throw new Error("Price must be a non-negative number");
    $set.Price = clean.Price;
  }

  const { value } = await db.collection("HourPricePerVehicle").findOneAndUpdate(
    { _id: new ObjectId(id) },
    { $set },
    { returnDocument: "after", collation: { locale: "en", strength: 2 } }
  );

  if (!value) throw new Error("Vehicle type not found or update failed.");
  return value;
}

/* -------------------------------- DELETE -------------------------------- */
async function deleteVehiclePrice(id) {
  await connect2db();
  const result = await db
    .collection("HourPricePerVehicle")
    .deleteOne({ _id: new ObjectId(id) });
  if (!result.deletedCount)
    throw new Error("Vehicle type not found or already deleted.");
  return { success: true, message: "Vehicle price deleted successfully." };
}

/* --------------------- DROPDOWN (distinct VehicleTypes) --------------------- */
async function getVehicleTypeDropdown() {
  await connect2db();
  return db.collection("HourPricePerVehicle").distinct("VehicleType");
}

async function getVehiclePriceById(id) {
  await connect2db();
  return db.collection("HourPricePerVehicle").findOne({ _id: new ObjectId(id) });
}

module.exports = {
  connect2db,
  getVehiclePricesFromDB,
  insertVehiclePrice,
  updateVehiclePrice,
  deleteVehiclePrice,
  getVehicleTypeDropdown,
  // alias to match either import name on the server:
  getVehicleTypeDropdownList: getVehicleTypeDropdown,
  getVehiclePriceById,
};
