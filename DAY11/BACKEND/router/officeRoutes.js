import express from "express";

const router = express.Router();
const offices = [];

router.get("/", (req, res) => {
    res.json(offices);
});

router.post("/", (req, res) => {
    const { name, email } = req.body;

    if (!name || !email) {
        return res.status(400).json({
            message: "Name and email are required"
        });
    }

    const office = { name, email };
    offices.push(office);

    res.status(201).json({
        message: "office added",
        office
    });
});

export default router;