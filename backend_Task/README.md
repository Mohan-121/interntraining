# Student Management System - Express.js REST API

A complete CRUD REST API built using **Express.js**, adhering to RESTful standards, appropriate HTTP status codes, security best practices (**Helmet**), cross-origin requests (**CORS**), and JSON body parsing (`express.json()`).

---

## 🚀 How to Run the Server

1. **Install dependencies** (if not already installed):
   ```bash
   npm install
   ```
2. **Start the server**:
   ```bash
   npm start
   ```
   The server will start at: `http://localhost:3000`

3. **Run the automated test suite**:
   ```bash
   node test-endpoints.js
   ```

---

## 📌 API Endpoints Overview

| Method | Endpoint | Description | Status Code | Request Body |
|---|---|---|---|---|
| `GET` | `/` | Root / Health check & route directory | `200 OK` | None |
| `GET` | `/api/students` | Get list of all students | `200 OK` | None |
| `GET` | `/api/students/:id` | Get single student by numeric ID | `200 OK` / `404 Not Found` | None |
| `POST` | `/api/students` | Add a new student | `201 Created` / `400 Bad Request` | `{ name, age, course, email }` |
| `PUT` | `/api/students/:id` | Update an existing student | `200 OK` / `400 Bad Request` / `404 Not Found` | `{ name?, age?, course?, email? }` |
| `DELETE` | `/api/students/:id` | Delete a student by ID | `200 OK` / `404 Not Found` | None |

---

## 🧪 Postman Testing

A ready-to-use Postman collection is included in the project:
`students_api.postman_collection.json`

### Steps to import into Postman:
1. Open **Postman**.
2. Click **Import** (top left).
3. Drag and drop `students_api.postman_collection.json` (or click *Browse* and select the file).
4. Run each request sequentially!
