import request from "supertest";
import app from "../server.js";

test("get all website accounts", async () => {
    const response = await request(app).get("/api/websites");

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
});

test("add a website account", async () => {
    const response = await request(app)
        .post("/api/websites")
        .send({
            username: "testuser",
            password: "example-password"
        });

    expect(response.status).toBe(201);
    expect(response.body.message).toBe("website account added");
    expect(response.body.websiteAccount).toEqual({
        username: "testuser",
        password: "example-password"
    });
});