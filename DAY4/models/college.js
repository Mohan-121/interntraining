
import mongoose from "mongoose";

// 1. Create Schema
const collegeSchema = new mongoose.Schema({
    fullname: {
        type: String,
        required: true,
        minlength: 3
    },
    age: {
        type: Number,
        required: true
    },
    email: {
        type: String,
        required: true
    },
    roles: {
        type: String,
        required: true,
        enum: ["student", "faculty"]
    }
});

// 2. Create Model
const College = mongoose.model("College", collegeSchema);

// 3. Insert Data
const newCollege = await College.create({
    fullname: "Karthik",
    age: 20,
    email: "krishkarthik.s20252aids@sece.ac.in",
    roles: "student"
});

console.log("Inserted:", newCollege);

// 4. Find All Documents
const colleges = await College.find();
console.log("All Colleges:", colleges);

// 5. Find One Document
const college = await College.findOne({
    fullname: "Karthik"
});

console.log("Single College:", college);