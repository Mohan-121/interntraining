import express from "express";

const router = express.Router();
const websiteAccounts = [];

router.get("/", (req, res) => {
    res.json(websiteAccounts);
});

router.post("/", (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({
            message: "Username and password are required"
        });
    }

    const websiteAccount = { username, password };
    websiteAccounts.push(websiteAccount);

    res.status(201).json({
        message: "website account added",
        websiteAccount
    });
});

export default router;