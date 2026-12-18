import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./db.js";

dotenv.config();
await connectDB();
const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const Employee = mongoose.model("Employee", new mongoose.Schema({
  Employee_name: { type: String, required: true, trim: true },
  id: { type: Number, required: true, unique: true },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, "Invalid email"],
  },
  mobile_number: {
    type: String,
    required: true,
    match: [/^\d{10}$/, "Mobile number must be 10 digits"],
  },
  department: { type: String, required: true, trim: true },
  designation: { type: String, required: true, trim: true },
  date_of_joining: { type: Date, required: true },
  salary: { type: Number, required: true, min: 0 },
  status: { type: String, enum: ["Active", "Inactive"], default: "Active" },
}, { timestamps: true }));

const notFound = (res) => res.status(404).json({ message: "Employee not found" });

app.post("/employees", async (req, res) => {
  const employee = await Employee.create(req.body);
  res.status(201).json(employee);
});

// View all, with optional search and filter
app.get("/employees", async (req, res) => {
  const { search, department, status } = req.query;
  const filter = {};

  if (department) filter.department = String(department);
  if (status) filter.status = String(status);
  if (search) {
    const text = String(search).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.Employee_name = { $regex: text, $options: "i" };
  }

  res.json({
    message: "Welcome to Employee Management System",
    employees: await Employee.find(filter),
  });
});

app.get("/employees/:id", async (req, res) => {
  const employee = await Employee.findOne({ id: req.params.id });
  if (!employee) return notFound(res);
  res.json(employee);
});

app.put("/employees/:id", async (req, res) => {
  const employee = await Employee.findOneAndUpdate(
    { id: req.params.id },
    req.body,
    { returnDocument: "after", runValidators: true }
  );
  if (!employee) return notFound(res);
  res.json(employee);
});

app.delete("/employees/:id", async (req, res) => {
  const employee = await Employee.findOneAndDelete({ id: req.params.id });
  if (!employee) return notFound(res);
  res.json({ message: "Employee deleted" });
});

app.use((err, req, res, next) => {
  if (err.code === 11000) {
    return res.status(409).json({ message: "Employee id or email already exists" });
  }
  res.status(400).json({ message: err.message });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});