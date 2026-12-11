import express from "express";
const router = express.Router();
const colleges = [];

router.get("/", (req, res) => {
    res.json(colleges);
});
router.post("/", (req, res) => {
    const { collegeName, location, courses } = req.body;
    if (!collegeName || !location || !courses) {
        return res.status(400).json({ message: "College name, location, and courses are required" });
    }
    const college = {
        id: Date.now(),
        collegeName,
        location,
        courses
    }
    colleges.push(college);
    res.status(201).json({
        message: "College added successfully",
        college
    });
});

router.put("/:id", (req, res) => {
    const { id } = req.params;
    const collegeIndex = colleges.findIndex(college => college.id === parseInt(id));
    if (collegeIndex === -1) {
        return res.status(404).json({ message: "College not found" });
    }
    const { collegeName, location, courses } = req.body;
    colleges[collegeIndex] = { ...colleges[collegeIndex], collegeName, location, courses };
    res.json({
        message: "College updated successfully",
        college: colleges[collegeIndex]
    });
});

router.delete("/:id", (req, res) => {
    const { id } = req.params;
    const collegeIndex = colleges.findIndex(college => college.id === parseInt(id));
    if (collegeIndex === -1) {
        return res.status(404).json({ message: "College not found" });
    }
    colleges.splice(collegeIndex, 1);
    res.json({ message: "College deleted successfully" });
});

export default router;