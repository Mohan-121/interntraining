
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet());

app.use(cors());

app.use(express.json());

let students = [
  { id: 1, name: "Alice Johnson", age: 20, course: "Computer Science", email: "alice@example.com" },
  { id: 2, name: "Bob Smith", age: 22, course: "Mechanical Engineering", email: "bob@example.com" },
  { id: 3, name: "Charlie Brown", age: 21, course: "Information Technology", email: "charlie@example.com" }
];

let nextId = 4;

app.get('/', (req, res) => {
  res.status(200).json({
    message: "Welcome to Student Management API",
    endpoints: {
      getAllStudents: "GET /api/students",
      getStudentById: "GET /api/students/:id",
      addStudent: "POST /api/students",
      updateStudent: "PUT /api/students/:id",
      deleteStudent: "DELETE /api/students/:id"
    }
  });
});

app.get('/api/students', (req, res) => {
  res.status(200).json({
    success: true,
    count: students.length,
    data: students
  });
});

app.get('/api/students/:id', (req, res) => {
  const studentId = parseInt(req.params.id, 10);

  if (isNaN(studentId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid student ID. ID must be a number."
    });
  }

  const student = students.find(s => s.id === studentId);

  if (!student) {
    return res.status(404).json({
      success: false,
      message: `Student with ID ${studentId} not found.`
    });
  }

  res.status(200).json({
    success: true,
    data: student
  });
});

app.post('/api/students', (req, res) => {
  const { name, age, course, email } = req.body;

  if (!name || age === undefined || !course || !email) {
    return res.status(400).json({
      success: false,
      message: "Please provide all required fields: name, age, course, and email."
    });
  }

  if (typeof age !== 'number' || age <= 0) {
    return res.status(400).json({
      success: false,
      message: "Age must be a valid positive number."
    });
  }

  const newStudent = {
    id: nextId++,
    name: name.trim(),
    age,
    course: course.trim(),
    email: email.trim()
  };

  students.push(newStudent);

  res.status(201).json({
    success: true,
    message: "Student added successfully.",
    data: newStudent
  });
});

app.put('/api/students/:id', (req, res) => {
  const studentId = parseInt(req.params.id, 10);

  if (isNaN(studentId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid student ID. ID must be a number."
    });
  }

  const studentIndex = students.findIndex(s => s.id === studentId);

  if (studentIndex === -1) {
    return res.status(404).json({
      success: false,
      message: `Student with ID ${studentId} not found.`
    });
  }

  const { name, age, course, email } = req.body;

  if (!name && age === undefined && !course && !email) {
    return res.status(400).json({
      success: false,
      message: "Please provide at least one field to update (name, age, course, email)."
    });
  }

  if (age !== undefined && (typeof age !== 'number' || age <= 0)) {
    return res.status(400).json({
      success: false,
      message: "Age must be a valid positive number."
    });
  }

  
  const existingStudent = students[studentIndex];
  const updatedStudent = {
    ...existingStudent,
    name: name !== undefined ? name.trim() : existingStudent.name,
    age: age !== undefined ? age : existingStudent.age,
    course: course !== undefined ? course.trim() : existingStudent.course,
    email: email !== undefined ? email.trim() : existingStudent.email
  };

  students[studentIndex] = updatedStudent;

  res.status(200).json({
    success: true,
    message: "Student updated successfully.",
    data: updatedStudent
  });
});

app.delete('/api/students/:id', (req, res) => {
  const studentId = parseInt(req.params.id, 10);

  if (isNaN(studentId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid student ID. ID must be a number."
    });
  }

  const studentIndex = students.findIndex(s => s.id === studentId);


  if (studentIndex === -1) {
    return res.status(404).json({
      success: false,
      message: `Student with ID ${studentId} not found.`
    });
  }

  const deletedStudent = students.splice(studentIndex, 1)[0];

  res.status(200).json({
    success: true,
    message: `Student with ID ${studentId} deleted successfully.`,
    data: deletedStudent
  });
});


app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
});

app.use((err, req, res, next) => {
  console.error("Unhandled error:", err.stack);
  res.status(500).json({
    success: false,
    message: "Internal server error."
  });
});

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
