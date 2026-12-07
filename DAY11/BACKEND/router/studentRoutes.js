import express from "express";

const router = express.Router();
const students = [];
let nextId = 1;

router.get("/", (req, res) => {
    res.json(students);
});

router.post("/", (req, res) => {
    const { name } = req.body;

    if (!name) {
        return res.status(400).json({
            message: "Name is required"
        });
    }

    const student = {
        id: nextId++,
        name
    };
    students.push(student);

    res.status(201).json({
        message: "student added",
        student
    });
});

export default router;
