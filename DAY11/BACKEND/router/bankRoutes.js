import express from "express";

const router = express.Router();
const bankEmployees = [];
let nextId = 1;

router.get("/", (req, res) => {
    res.json(bankEmployees);
});

router.post("/", (req, res) => {
    const { post } = req.body;

    if (!post) {
        return res.status(400).json({
            message: "Post is required"
        });
    }

    const bankEmployee = {
        id: nextId++,
        post
    };
    bankEmployees.push(bankEmployee);

    res.status(201).json({
        message: "bank employee added",
        bankEmployee
    });
});

export default router;