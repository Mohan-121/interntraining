import request from "supertest";
import app from "../server.js";

test("get all colleges", async () => {
    const response = await request(app).get("/api/colleges");

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
});

test("add a college department", async () => {
    const response = await request(app)
        .post("/api/colleges")
        .send({ department: "Computer Science" });

    expect(response.status).toBe(201);
    expect(response.body.message).toBe("college added");
    expect(response.body.college).toEqual({
        id: expect.any(Number),
        department: "Computer Science"
    });
});
