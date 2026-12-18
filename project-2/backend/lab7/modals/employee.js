import mongoose from "mongoose";

const employeeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true
    },
    empId: {
      type: String,
      required: [true, "Employee ID is required"],
      unique: true,
      trim: true,
      uppercase: true
    },
    designation: {
      type: String,
      required: [true, "Designation is required"],
      trim: true
    },
    dateOfJoining: {
      type: Date,
      required: [true, "Date of joining is required"]
    },
    department: {
      type: String,
      required: [true, "Department is required"],
      trim: true
    },
    salary: {
      type: Number,
      required: [true, "Salary is required"],
      min: [0, "Salary cannot be negative"]
    },
    mobileNo: {
      type: String,
      required: [true, "Mobile number is required"],
      unique: true,
      match: [/^[6-9]\d{9}$/, "Mobile number must be 10 digits"]
    }
  },
  { timestamps: true }
);

const Employee = mongoose.model("Employee", employeeSchema);

export default Employee;