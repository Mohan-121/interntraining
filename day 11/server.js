import express from "express";
import studentRoutes from "./studentRoutes.js";
import collegeRoutes from "./collegeRoute.js";

const app = express();

app.use(express.json());
app.use("/api/students", studentRoutes);
app.use("/api/colleges", collegeRoutes);

export default app;
