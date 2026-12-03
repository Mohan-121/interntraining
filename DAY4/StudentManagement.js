import express from "express";
import cors from "cors";
import helmet from "helmet";
import "dotenv/config";

const app = express();
const router = express.Router();

const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet());
app.use(express.json());
app.use(cors());

// Student Array
let students = [
    { id: 1, fullname: "ARUN", department: "CSE" },
    { id: 2, fullname: "KRISH", department: "AIDS" },
    { id: 3, fullname: "KARTHIK", department: "AIML" }
];

// 1. GET - Display all students
router.get("/", (req, res) => {
    res.status(200).json(students);
});

// 2. POST - Add new student
router.post("/", (req, res) => {
    students.push(req.body);

    res.status(201).json({
        message: "Student added successfully",
        student: req.body
    });
});

// 3. GET - Display student by ID
router.get("/:id", (req, res) => {
    const id = Number(req.params.id);

    const student = students.find(s => s.id === id);

    if (!student) {
        return res.status(404).json({
            message: "Student not found"
        });
    }

    res.status(200).json(student);
});

// 4. PUT - Update student details
router.put("/:id", (req, res) => {
    const id = Number(req.params.id);

    const index = students.findIndex(s => s.id === id);

    if (index === -1) {
        return res.status(404).json({
            message: "Student not found"
        });
    }

    students[index] = {
        ...students[index],
        ...req.body,
        id: id
    };

    res.status(200).json({
        message: "Student updated successfully",
        student: students[index]
    });
});

// 5. DELETE - Delete student
router.delete("/:id", (req, res) => {
    const id = Number(req.params.id);

    const index = students.findIndex(s => s.id === id);

    if (index === -1) {
        return res.status(404).json({
            message: "Student not found"
        });
    }

    const deletedStudent = students.splice(index, 1);

    res.status(200).json({
        message: "Student deleted successfully",
        student: deletedStudent[0]
    });
});

// Router
app.use("/students", router);

// Start Server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});