import request from "supertest";
import app from "../server.js";

test("get all colleges", async () => {
    const res = await request(app).get("/api/colleges");
    expect(res.status).toBe(200);
    expect(res.body).toBeInstanceOf(Array);
});

test("add a new college", async () => {
    const newCollege = {
        collegeName: "Test College",
        location: "Test Location",
        courses: ["Computer Science", "Mathematics"]
    };
    const res = await request(app).post("/api/colleges").send(newCollege);
    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty("message", "College added successfully");
});

test("update a college", async () => {
    const newCollege = {
        collegeName: "Test College",
        location: "Test Location",
        courses: ["Computer Science", "Mathematics"]
    };
    const created = await request(app).post("/api/colleges").send(newCollege);
    const collegeId = created.body.college.id;
    const updatedCollege = { ...newCollege, location: "Updated Location" };
    const res = await request(app).put(`/api/colleges/${collegeId}`).send(updatedCollege);

    expect(created.status).toBe(201);
    expect(res.status).toBe(200);
    expect(res.body.college.location).toBe("Updated Location");
});

test("delete a college", async () => {
    const newCollege = {
        collegeName: "Test College",
        location: "Test Location",
        courses: ["Computer Science", "Mathematics"]
    };
    const created = await request(app).post("/api/colleges").send(newCollege);
    const collegeId = created.body.college.id;
    const res = await request(app).delete(`/api/colleges/${collegeId}`);

    expect(created.status).toBe(201);
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("message", "College deleted successfully");
});