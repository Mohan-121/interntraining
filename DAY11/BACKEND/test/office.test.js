import request from "supertest";
import app from "../server.js";

test("get all offices", async () => {
    const response = await request(app).get("/api/offices");

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
});

test("add an office", async () => {
    const response = await request(app)
        .post("/api/offices")
        .send({
            name: "John Doe",
            email: "john.doe@example.com"
        });

    expect(response.status).toBe(201);
    expect(response.body.message).toBe("office added");
    expect(response.body.office).toEqual({
        name: "John Doe",
        email: "john.doe@example.com"
    });
});