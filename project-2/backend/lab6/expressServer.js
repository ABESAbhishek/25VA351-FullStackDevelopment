import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import connectDB from "./db.js";
import Student from "./modals/student.js";

dotenv.config();
const databaseConnected = await connectDB();

const app = express();
const port = process.env.PORT || 3002;

app.use(cors());
app.use(express.json({ limit: "1mb" }));

const users = [];
let nextUserId = 1;

const hashPassword = (password) => {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
};

const verifyPassword = (password, storedHash) => {
  if (!storedHash || typeof password !== "string") return false;
  const [salt, hash] = storedHash.split(":");
  if (!salt || !hash) return false;
  const candidate = scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, "hex");
  return candidate.length === expected.length && timingSafeEqual(candidate, expected);
};

const publicUser = ({ passwordHash, ...user }) => user;
const findUser = (id) => users.find((user) => user.id === Number(id));

app.get("/", (_req, res) => {
  res.json({ message: "Lab 6 Express server is running" });
});

app.get("/users", (_req, res) => {
  res.json({ message: "Users retrieved successfully", userData: users.map(publicUser), users: users.map(publicUser) });
});

app.get("/user/:id", (req, res) => {
  const user = findUser(req.params.id);
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json({ message: "User retrieved successfully", user: publicUser(user) });
});

const createUser = (req, res) => {
  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = req.body?.password;

  if (!name || !/^\S+@\S+\.\S+$/.test(email)) {
    return res.status(400).json({ message: "A name and valid email are required" });
  }
  if (password !== undefined && (typeof password !== "string" || password.length < 6)) {
    return res.status(400).json({ message: "Password must contain at least 6 characters" });
  }
  if (users.some((user) => user.email === email)) {
    return res.status(409).json({ message: "An account with this email already exists" });
  }

  const user = {
    id: nextUserId++,
    name,
    email,
    ...(password ? { passwordHash: hashPassword(password) } : {}),
  };
  users.push(user);
  return res.status(201).json({ message: "User created successfully", user: publicUser(user) });
};

app.post(["/users", "/user"], createUser);

app.post("/login", (req, res) => {
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = req.body?.password;
  const user = users.find((item) => item.email === email);

  if (!user || !verifyPassword(password, user.passwordHash)) {
    return res.status(401).json({ message: "Invalid email or password" });
  }
  return res.json({ message: "Signed in successfully", user: publicUser(user) });
});

const updateUser = (req, res) => {
  const user = findUser(req.params.id);
  if (!user) return res.status(404).json({ message: "User not found" });

  const name = typeof req.body?.name === "string" ? req.body.name.trim() : user.name;
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : user.email;
  if (!name || !/^\S+@\S+\.\S+$/.test(email)) {
    return res.status(400).json({ message: "A name and valid email are required" });
  }
  if (users.some((item) => item.id !== user.id && item.email === email)) {
    return res.status(409).json({ message: "Email is already in use" });
  }
  user.name = name;
  user.email = email;
  return res.json({ message: "User updated successfully", user: publicUser(user) });
};

app.put(["/users/:id", "/user/:id"], updateUser);

app.delete(["/users/:id", "/user/:id"], (req, res) => {
  const index = users.findIndex((user) => user.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ message: "User not found" });
  users.splice(index, 1);
  return res.json({ message: "User deleted successfully" });
});

app.post("/test-db", async (_req, res, next) => {
  if (!databaseConnected) return res.status(503).json({ message: "MongoDB is not configured. Add MONGODB_URI to backend/lab6/.env." });
  try {
    const student = await Student.create({ name: "Demo Student", email: "demo.student@example.com", course: "Computer Science" });
    return res.status(201).json({ message: "Data inserted successfully", student });
  } catch (error) {
    return next(error);
  }
});

app.get("/test-db", async (_req, res, next) => {
  if (!databaseConnected) return res.status(503).json({ message: "MongoDB is not configured. Add MONGODB_URI to backend/lab6/.env." });
  try {
    const students = await Student.find();
    return res.json({ message: "Data retrieved successfully", students });
  } catch (error) {
    return next(error);
  }
});

app.use((error, _req, res, _next) => {
  if (error instanceof SyntaxError && "body" in error) {
    return res.status(400).json({ message: "Request body must contain valid JSON" });
  }
  console.error(error);
  return res.status(500).json({ message: "Internal server error" });
});

app.listen(port, () => console.log(`Server is running on http://localhost:${port}`));
