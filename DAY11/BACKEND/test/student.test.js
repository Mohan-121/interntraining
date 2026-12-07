import request from "supertest";
import app from "../server.js";

test("get all students", async () => {
    const response = await request(app).get("/api/students");

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
});

test("add a student", async () => {
    const response = await request(app)
        .post("/api/students")
        .send({ name: "John Doe" });

    expect(response.status).toBe(201);
    expect(response.body.message).toBe("student added");
    expect(response.body.student).toEqual({
        id: expect.any(Number),
        name: "John Doe"
    });
});
