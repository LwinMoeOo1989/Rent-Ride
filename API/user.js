const { MongoClient } = require("mongodb");
const {  ObjectId } = require("mongodb"); 

const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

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


async function getUserById(userId) {
  return await db.collection('Users').findOne({ _id: new ObjectId(userId) }, { projection: { Password: 0 } });
}


// ───────────────────────── READ ─────────────────────────
async function getUsersFromDB(filters = {}) {
  const query = {};
  if (filters.search) {
    const r = new RegExp(filters.search, "i");
    query.$or = [
      { UserName: r },
      { UserEmail: r },
      { UserPhoneNumber: r },
    ];
  }
  if (filters.userType) query.UserType = filters.userType;

 const cursor = db.collection("Users").find(query, { projection: { Password: 0 } });

  if (filters.offset !== undefined) cursor.skip(filters.offset);
  if (filters.limit !== undefined) cursor.limit(filters.limit);
  return cursor.toArray();
}

// ───────────────────────── CREATE ────────────────────────
async function insertDBUser(user) {
  console.log("Inserting User:", user);
  const required = [
    "UserName",
    "UserType",
    "UserEmail",
    "UserPhoneNumber",
    "Password",
  ];
  required.forEach((f) => {
    if (!user[f]) throw new Error(`${f} is required.`);
  });

  const dup = await db.collection("Users").findOne({
    $or: [
      { UserEmail: user.UserEmail },
      { UserPhoneNumber: user.UserPhoneNumber },
    ],
  });
  if (dup) throw new Error("A user with this email or phone already exists.");

   // 🔒 密码加密
  const hashedPassword = await bcrypt.hash(user.Password, 10);
  user.Password = hashedPassword;
  
  await db.collection("Users").insertOne(user);
  console.log("User inserted.");
  return user;
}

// ─────────── UPDATE ───────────
async function updateUser(userId, changes) {
  if (!userId) throw new Error("userId is required.");
  if (!changes || typeof changes !== "object") throw new Error("changes must be an object.");

  // TEMP: debug what the API is actually sending
  console.log("RAW changes:", JSON.stringify({ ...changes, Password: changes?.Password ? "[REDACTED]" : changes?.Password }));

  // normalize key (handles lowercase from clients)
  if (!("Password" in changes) && "password" in changes) {
    changes.Password = changes.password;
    delete changes.password;
  }

  // hash when provided and non-empty
  if ("Password" in changes) {
    const pwd = (changes.Password ?? "").toString().trim();
    if (!pwd) {
      delete changes.Password; // ignore empty
    } else {
      // safety net: only hash if not already bcrypt
      if (!pwd.startsWith("$2a$") && !pwd.startsWith("$2b$") && !pwd.startsWith("$2y$")) {
        console.log("Hashing password for user:", userId);
        changes.Password = await bcrypt.hash(pwd, 10);
      } else {
        console.log("Password already hashed, skipping rehash");
        changes.Password = pwd; // keep as-is
      }
    }
  }

  const { value } = await db.collection("Users").findOneAndUpdate(
    { _id: new ObjectId(userId) },
    { $set: changes },
    { returnDocument: "after", projection: { Password: 0 } }
  );

  if (!value) throw new Error("User not found or update failed.");
  return value;
}


// ─────────── DELETE ───────────
async function deleteUser(userId) {
  const { deletedCount } = await db
    .collection("Users")
    .deleteOne({ _id: new ObjectId(userId) });  // ← use _id

  if (!deletedCount) throw new Error("User not found or already deleted.");
  return { success: true, message: "User deleted successfully." };
}

// 登录功能
async function loginUser({ emailOrPhone, password }) {
  const query = {
    $or: [
      { UserEmail: emailOrPhone },
      { UserPhoneNumber: emailOrPhone },
    ]
  };

  console.log("Login query:", emailOrPhone);
  console.log("Login password:", password);

  const user = await db.collection("Users").findOne(query);
    console.log("Query object:", user.Password);
  if (!user) throw new Error("User not found.");

  const isMatch = await bcrypt.compare(password, user.Password);
  if (!isMatch) throw new Error("Invalid password.");
console.log("Password match:", isMatch);
console.log("Password match:", user);
  // 生成 JWT
 const token = jwt.sign({ id: user._id.toString(), UserName: user.UserName, UserType: user.UserType }, JWT_SECRET, { expiresIn: "2h" });

  return {
    message: "Login successful",
    token,
    user: {
      _id: user._id,  //  用 MongoDB 的真实 ID
      UserName: user.UserName,
      UserType: user.UserType,
      UserEmail: user.UserEmail,
    },
  };
}
// ───────────────────────── DROPDOWN ─────────────────────
function getDropdownData() {
  return { UserTypes: ["Admin", "Employee"] };
}

function getUserDropdownData() {
  return { UserTypes: ["Admin", "Employee"] };
}

async function getNextSequence(collectionName) {

    const result = await db.collection('docounterUser').findOneAndUpdate(
        { name: collectionName },
        {            
            $inc: { current: 1 },          // Increment the counter by 1
        },
        {
            returnDocument: 'after',        // Return the updated document after the change
            upsert: true,                   // Create the document if it doesn't exist
        }
    );

    return result.current;    
}

module.exports = {
  connect2db,
  getUsersFromDB,
  insertDBUser,
  updateUser,
  deleteUser,
  loginUser,
  getDropdownData,
  getNextSequence,
  getUserDropdownData,
  getUserById,
};
