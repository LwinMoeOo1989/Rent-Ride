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
  console.log("Connected to MongoDB");
  return db;
}

// ───────────────────────── READ ─────────────────────────
async function getEndDestinationsFromDB(filters = {}) {
  await connect2db();

  const query = {};
  if (filters.search) {
    const r = new RegExp(filters.search, "i");
    query.$or = [
      { Place: r },
      { Price: { $regex: r } },
    ];
  }

  if (filters.place) {
    query.Place = filters.place;
  }

  const cursor = db.collection("EndDestinations").find(query);
  if (filters.offset !== undefined) cursor.skip(filters.offset);
  if (filters.limit !== undefined) cursor.limit(filters.limit);
  return cursor.toArray();
}

// ───────────────────────── CREATE ────────────────────────
async function insertEndDestination(destination) {
  try {
    await connect2db();
    console.log("Inserting:", destination);

    const required = ["Place", "Price"];
    required.forEach((f) => {
      if (!destination[f]) throw new Error(`${f} is required.`);
    });

    const result = await db.collection("EndDestinations").insertOne(destination);
    console.log("Insert result:", result);

    if (!result.acknowledged) throw new Error("Insert not acknowledged");

    return { ...destination, _id: result.insertedId };
  } catch (err) {
    console.error("Insert failed:", err.message);
    throw err;
  }
}

// ─────────── UPDATE ───────────
async function updateEndDestination(id, changes) {
  await connect2db();
  console.log("Updating EndDestination _id:", id, "with:", changes);

  const { value } = await db.collection("EndDestinations").findOneAndUpdate(
    { _id: new ObjectId(id) },
    { $set: changes },
    { returnDocument: "after" }
  );

  if (!value) throw new Error("EndDestination not found or update failed.");
  return value;
}

// ─────────── DELETE ───────────
async function deleteEndDestination(id) {
  try {
    await connect2db();
    const result = await db.collection("EndDestinations").deleteOne({ _id: new ObjectId(id) });
    if (!result.deletedCount) throw new Error("EndDestination not found or already deleted.");
    return { success: true, message: "EndDestination deleted successfully." };
  } catch (err) {
    console.error("Delete error:", err);
    throw new Error(err.message);
  }
}
// ───────────────────────── DROPDOWN ─────────────────────
async function getEndDestinationDropdownData() {
  await connect2db();
  return db.collection("EndDestinations").distinct("Place");
}
async function getDestinationById(id) {
  await connect2db();
  return db.collection('EndDestinations').findOne({ _id: new ObjectId(id) });
}

module.exports = {
  connect2db,
  getEndDestinationsFromDB,
  insertEndDestination,
  updateEndDestination,
  deleteEndDestination,
  getEndDestinationDropdownData,
  getDestinationById,
};
