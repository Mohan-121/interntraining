import express from "express";

const router = express.Router();
const colleges = [];
let nextId = 1;

router.get("/", (req, res) => {
    res.json(colleges);
});

router.post("/", (req, res) => {
    const { department } = req.body;

    if (!department) {
        return res.status(400).json({
            message: "Department is required"
        });
    }

    const college = {
        id: nextId++,
        department
    };
    colleges.push(college);

    res.status(201).json({
        message: "college added",
        college
    });
});

export default router;
