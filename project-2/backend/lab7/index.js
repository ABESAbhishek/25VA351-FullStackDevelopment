import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDb from "./db.js";
import Employee from "./modals/employee.js";

dotenv.config();
await connectDb();

const app = express();
const port = process.env.PORT || 3002;

app.use(cors());
app.use(express.json());


const handleError = (res, error) => {
  if (error.code === 11000) {
    const field = Object.keys(error.keyValue)[0];
    return res.status(409).json({
      message: `${field} already exists`
    });
  }

  if (error.name === "ValidationError") {
    return res.status(400).json({
      message: "Validation failed",
      errors: Object.values(error.errors).map((e) => e.message)
    });
  }

  if (error.name === "CastError") {
    return res.status(400).json({
      message: `Invalid value for ${error.path}`
    });
  }

  res.status(500).json({
    message: "Something went wrong",
    error: error.message
  });
};

// Home route
app.get("/", (req, res) => {
  res.status(200).json({
    message: "HRMS server is running"
  });
});

app.get("/employees", async (req, res) => {
  try {
    const filter = {};
    if (req.query.department) filter.department = req.query.department;
    if (req.query.designation) filter.designation = req.query.designation;

    const employees = await Employee.find(filter).sort({ empId: 1 });

    res.status(200).json({
      message: "Data received",
      total: employees.length,
      employees: employees
    });
  } catch (error) {
    handleError(res, error);
  }
});

// GET employee by Emp ID
app.get("/employees/:empId", async (req, res) => {
  try {
    const employee = await Employee.findOne({
      empId: req.params.empId.toUpperCase()
    });

    if (!employee) {
      return res.status(404).json({
        message: "Employee not found"
      });
    }

    res.status(200).json({
      message: "Data received",
      employee: employee
    });
  } catch (error) {
    handleError(res, error);
  }
});

// POST - Create employee
app.post("/employees", async (req, res) => {
  try {
    const { name, empId, designation, dateOfJoining, department, salary, mobileNo } = req.body;

    const employee = await Employee.create({
      name,
      empId,
      designation,
      dateOfJoining,
      department,
      salary,
      mobileNo
    });

    res.status(201).json({
      message: "Employee created successfully",
      employee: employee
    });
  } catch (error) {
    handleError(res, error);
  }
});

// PUT - Update employee
app.put("/employees/:empId", async (req, res) => {
  try {
    const { name, designation, dateOfJoining, department, salary, mobileNo } = req.body;

    const employee = await Employee.findOneAndUpdate(
      { empId: req.params.empId.toUpperCase() },
      { name, designation, dateOfJoining, department, salary, mobileNo },
      { new: true, runValidators: true }
    );

    if (!employee) {
      return res.status(404).json({
        message: "Employee not found"
      });
    }

    res.status(200).json({
      message: "Employee updated successfully",
      employee: employee
    });
  } catch (error) {
    handleError(res, error);
  }
});

// DELETE - Delete employee
app.delete("/employees/:empId", async (req, res) => {
  try {
    const employee = await Employee.findOneAndDelete({
      empId: req.params.empId.toUpperCase()
    });

    if (!employee) {
      return res.status(404).json({
        message: "Employee not found"
      });
    }

    res.status(200).json({
      message: "Employee deleted successfully"
    });
  } catch (error) {
    handleError(res, error);
  }
});

// GET - Department-wise report
app.get("/reports/departments", async (req, res) => {
  try {
    const report = await Employee.aggregate([
      {
        $group: {
          _id: "$department",
          totalEmployees: { $sum: 1 },
          totalSalary: { $sum: "$salary" },
          avgSalary: { $avg: "$salary" }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.status(200).json({
      message: "Report generated",
      report: report
    });
  } catch (error) {
    handleError(res, error);
  }
});

// Start server
app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});