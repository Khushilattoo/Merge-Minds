// These tests do not need a database: they check things that fail BEFORE the database is used.
import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../app.js";

describe("protected routes", () => {
  const protectedRoutes = [
    ["get", "/api/auth/me"],
    ["get", "/api/reviews"],
    ["post", "/api/reviews"],
    ["get", "/api/reviews/123"],
    ["delete", "/api/reviews/123"],
    ["get", "/api/dashboard/stats"],
    ["get", "/api/learning/recommendations"],
    ["get", "/api/github/files"],
    ["post", "/api/ai/suggest-fix"],
  ];
  for (const [method, url] of protectedRoutes) {
    it(`${method.toUpperCase()} ${url} needs a token`, async () => {
      const res = await request(app)[method](url);
      expect(res.status).toBe(401);
    });
  }
  it("rejects a fake token", async () => {
    const res = await request(app).get("/api/reviews").set("Authorization", "Bearer fake.token.here");
    expect(res.status).toBe(401);
  });
});

describe("input validation on auth routes", () => {
  it("rejects a bad registration", async () => {
    const res = await request(app).post("/api/auth/register").send({ name: "A", email: "bad", password: "1" });
    expect(res.status).toBe(400);
  });
  it("rejects a login without a password", async () => {
    const res = await request(app).post("/api/auth/login").send({ email: "a@b.co" });
    expect(res.status).toBe(400);
  });
});

describe("public demo routes", () => {
  it("health check works", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
  });
  it("returns sample files with bugs", async () => {
    const res = await request(app).get("/api/samples");
    expect(res.body.samples.length).toBeGreaterThanOrEqual(4);
  });
  it("runs a demo review without logging in", async () => {
    const res = await request(app).post("/api/demo/analyze").send({ code: "x = eval(a)", language: "python" });
    expect(res.status).toBe(200);
    expect(res.body.review.provider.demo).toBe(true);
    expect(res.body.review.issues.length).toBeGreaterThan(0);
  });
  it("validates demo input", async () => {
    const res = await request(app).post("/api/demo/analyze").send({ code: "", language: "python" });
    expect(res.status).toBe(400);
  });
  it("does not leak stack traces on unknown routes", async () => {
    const res = await request(app).get("/api/nothing-here");
    expect(res.status).toBe(404);
    expect(JSON.stringify(res.body)).not.toMatch(/at .*\.js/);
  });
});
