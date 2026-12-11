import express from "express";
const router = express.Router();
const students = [];
router.get("/", (req, res) => {
    res.json(students);
});

router.post("/", (req, res) => {
    const { name, email }= req.body;
    if(!name || !email){
        return res.status(400).json({message: "Name and email are required"});
    }
    const student={
        id:Date.now(),
        name,
        email
    }
    students.push(student);
    res.status(201).json({
        message: "Student added successfully",
        student
    });
});

router.put("/:id", (req, res) => {
    const { id } = req.params;
    const { name, email } = req.body;
    const studentIndex = students.findIndex(student => student.id === parseInt(id));
    if (studentIndex === -1) {
        return res.status(404).json({ message: "Student not found" });
    }
    students[studentIndex] = { ...students[studentIndex], name, email };
    res.json({
        message: "Student updated successfully",
        student: students[studentIndex]
    });
});

export default router;