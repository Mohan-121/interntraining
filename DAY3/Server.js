import express from "express";
import cors from "cors";
import helmet from "helmet";
import mongoose from "mongoose";
import "dotenv/config";
import userRoutes from "./routes/userroutes.js";

const app = express();
const PORT = process.env.PORT || 5000;
const demoMode = process.env.DEMO_MODE === "true";

app.use(helmet());
app.use(express.json());
app.use(cors());
app.use("/api/users", userRoutes);

app.use((error, req, res, next) => {
    if (error instanceof mongoose.Error.ValidationError ||
        error instanceof mongoose.Error.CastError) {
        return res.status(400).json({ message: error.message });
    }

    if (error.code === 11000) {
        return res.status(409).json({ message: "Email address already exists" });
    }

    if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
        return res.status(400).json({ message: "Invalid JSON request body" });
    }

    console.error(error);
    res.status(500).json({ message: "Internal server error" });
});

const startServer = async () => {
    if (demoMode) {
        console.warn("DEMO_MODE enabled: users are stored in memory and will not persist.");
    } else {
        const mongoUri = process.env.URL;

        if (!mongoUri) {
            throw new Error("URL is not set in the environment");
        }

        await mongoose.connect(mongoUri);
    }

    app.listen(PORT, () => {
        console.log(`Server listening on port ${PORT}`);
    });
};

startServer().catch((error) => {
    console.error("Failed to start server:", error);
    process.exitCode = 1;
});
