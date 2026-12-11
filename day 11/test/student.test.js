import request from "supertest";
import app from "../server.js";

test("GET all students", async () => {
	const response = await request(app).get("/api/students");
	expect(response.statusCode).toBe(200);
	expect(response.body).toEqual([]);
});

test("POST a student", async () => {
	const student = { name: "Test Student", email: "test@example.com" };
	const response = await request(app).post("/api/students").send(student);
	expect(response.statusCode).toBe(201);
	expect(response.body.student).toMatchObject(student);
});
