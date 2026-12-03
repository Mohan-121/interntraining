import express from "express";
import mongoose from "mongoose";
import User from "../models/models.js";

const router = express.Router();
const demoMode = process.env.DEMO_MODE === "true";
const demoUsers = demoMode
    ? [{
        _id: new mongoose.Types.ObjectId().toString(),
        fullName: "Sample Student",
        email: "sample.student@example.test",
        age: 20,
        role: "student",
        createdAt: new Date(),
        updatedAt: new Date()
    }]
    : [];

router.param("id", (req, res, next, id) => {
    if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({ message: "Invalid user id" });
    }

    next();
});

router.get("/", async (req, res) => {
    if (demoMode) {
        return res.json(demoUsers);
    }

    const users = await User.find().sort({ createdAt: -1 });
    res.json(users);
});

router.get("/:id", async (req, res) => {
    if (demoMode) {
        const user = demoUsers.find((item) => String(item._id) === req.params.id);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        return res.json(user);
    }

    const user = await User.findById(req.params.id);
    if (!user) {
        return res.status(404).json({ message: "User not found" });
    }

    res.json(user);
});

router.post("/", async (req, res) => {
    if (demoMode) {
        const user = new User(req.body);
        await user.validate();

        if (demoUsers.some((item) => item.email === user.email)) {
            return res.status(409).json({ message: "Email address already exists" });
        }

        const now = new Date();
        const createdUser = {
            ...user.toObject(),
            _id: user._id.toString(),
            createdAt: now,
            updatedAt: now
        };
        demoUsers.unshift(createdUser);
        return res.status(201).json(createdUser);
    }

    const user = await User.create(req.body);
    res.status(201).json(user);
});

router.put("/:id", async (req, res) => {
    if (demoMode) {
        const index = demoUsers.findIndex((item) => String(item._id) === req.params.id);
        if (index === -1) {
            return res.status(404).json({ message: "User not found" });
        }

        const currentUser = demoUsers[index];
        const updatedDocument = new User({
            fullName: req.body.fullName ?? currentUser.fullName,
            email: req.body.email ?? currentUser.email,
            age: req.body.age ?? currentUser.age,
            role: req.body.role ?? currentUser.role
        });
        await updatedDocument.validate();

        if (demoUsers.some((item, itemIndex) =>
            itemIndex !== index && item.email === updatedDocument.email
        )) {
            return res.status(409).json({ message: "Email address already exists" });
        }

        const updatedUser = {
            ...updatedDocument.toObject(),
            _id: String(currentUser._id),
            createdAt: currentUser.createdAt,
            updatedAt: new Date()
        };
        demoUsers[index] = updatedUser;
        return res.json(updatedUser);
    }

    const user = await User.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true, runValidators: true }
    );
    if (!user) {
        return res.status(404).json({ message: "User not found" });
    }

    res.json(user);
});

router.delete("/:id", async (req, res) => {
    if (demoMode) {
        const index = demoUsers.findIndex((item) => String(item._id) === req.params.id);
        if (index === -1) {
            return res.status(404).json({ message: "User not found" });
        }

        demoUsers.splice(index, 1);
        return res.status(204).end();
    }

    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
        return res.status(404).json({ message: "User not found" });
    }

    res.status(204).end();
});

export default router;
