require("dotenv").config();

const cors = require("cors");
const express = require("express");
const helmet = require("helmet");
const { MongoClient, ObjectId } = require("mongodb");

const app = express();
const port = Number(process.env.PORT) || 5000;
const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  throw new Error("MONGODB_URI must be set in the environment.");
}

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "10kb" }));

let users;

app.get("/api/users", async (req, res) => {
  const documents = await users.find({}).sort({ _id: -1 }).toArray();
  res.json(documents);
});

app.post("/api/users", async (req, res) => {
  const { name, email, age, role = "student" } = req.body;

  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof email !== "string" ||
    !email.trim() ||
    !Number.isInteger(age) ||
    age < 1 ||
    age > 120 ||
    role !== "student"
  ) {
    return res.status(400).json({ message: "Invalid user details." });
  }

  const user = {
    name: name.trim(),
    email: email.trim(),
    age,
    role,
  };
  const result = await users.insertOne(user);

  res.status(201).json({ ...user, _id: result.insertedId });
});

app.delete("/api/users/:id", async (req, res) => {
  if (!ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: "Invalid user ID." });
  }

  const result = await users.deleteOne({ _id: new ObjectId(req.params.id) });
  if (result.deletedCount === 0) {
    return res.status(404).json({ message: "User not found." });
  }

  res.status(204).end();
});

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  console.error("API request failed:", error);
  res.status(500).json({ message: "The server could not complete the request." });
});

async function start() {
  const client = new MongoClient(mongoUri);
  await client.connect();
  users = client
    .db(process.env.MONGODB_DATABASE || "pulseworks")
    .collection("users");

  app.listen(port, () => {
    console.log(`API listening on http://localhost:${port}`);
  });
}

start().catch(async (error) => {
  console.error("Failed to start API:", error);
  process.exitCode = 1;
});
