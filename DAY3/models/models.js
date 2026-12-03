import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    fullName: {
        type: String,
        required: true,
        minlength: 3,
        trim: true
    },
    age: {
        type: Number,
        required: true,
        min: 1,
        max: 120
    },
    email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
        unique: true
    },
    role: {
        type: String,
        required: true,
        enum: ["student", "faculty"],
        lowercase: true,
        trim: true
    }
}, { timestamps: true });

const User = mongoose.model("User", userSchema);

export default User;

