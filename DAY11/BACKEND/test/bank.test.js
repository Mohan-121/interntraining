import request from "supertest";
import app from "../server.js";

test("get all bank employees", async () => {
    const response = await request(app).get("/api/banks");

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
});

test.each(["manager", "accountant"])("add a bank employee with post %s", async (post) => {
    const response = await request(app)
        .post("/api/banks")
        .send({ post });

    expect(response.status).toBe(201);
    expect(response.body.message).toBe("bank employee added");
    expect(response.body.bankEmployee).toEqual({
        id: expect.any(Number),
        post
    });
});