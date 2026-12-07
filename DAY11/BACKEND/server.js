import express from "express";
import studentRoutes from "./router/studentRoutes.js";
import collegeRoutes from "./router/collegeRoutes.js";
import officeRoutes from "./router/officeRoutes.js";
import bankRoutes from "./router/bankRoutes.js";
import websiteRoutes from "./router/websiteRoutes.js";

const app = express();
app.use(express.json());
app.use("/api/students", studentRoutes);
app.use("/api/colleges", collegeRoutes);
app.use("/api/offices", officeRoutes);
app.use("/api/banks", bankRoutes);
app.use("/api/websites", websiteRoutes);

export default app;