// These tests use a temporary in-memory MongoDB (downloaded automatically the first time).
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import app from "../app.js";

let mongod;
let tokenA;
let tokenB;
let reviewId;

const SAMPLE = { code: 'var password = "abcd1234";\nconsole.log(eval(x));', language: "javascript", title: "Test review" };

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
}, 120000);

afterAll(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});

describe("registration and login", () => {
  it("registers two users", async () => {
    const a = await request(app).post("/api/auth/register").send({ name: "Alice", email: "alice@test.com", password: "password123" });
    const b = await request(app).post("/api/auth/register").send({ name: "Bob", email: "bob@test.com", password: "password123" });
    expect(a.status).toBe(201);
    expect(a.body.user.passwordHash).toBeUndefined();
    tokenA = a.body.token;
    tokenB = b.body.token;
  });
  it("blocks a duplicate email", async () => {
    const res = await request(app).post("/api/auth/register").send({ name: "Alice", email: "alice@test.com", password: "password123" });
    expect(res.status).toBe(409);
  });
  it("logs in with the right password only", async () => {
    const ok = await request(app).post("/api/auth/login").send({ email: "alice@test.com", password: "password123" });
    const bad = await request(app).post("/api/auth/login").send({ email: "alice@test.com", password: "wrong-password" });
    expect(ok.status).toBe(200);
    expect(bad.status).toBe(401);
  });
  it("returns the current user with a valid token", async () => {
    const res = await request(app).get("/api/auth/me").set("Authorization", `Bearer ${tokenA}`);
    expect(res.body.user.email).toBe("alice@test.com");
  });
});

describe("reviews, history and ownership", () => {
  it("creates a review (demo mode) and calculates a score", async () => {
    const res = await request(app).post("/api/reviews").set("Authorization", `Bearer ${tokenA}`).send(SAMPLE);
    expect(res.status).toBe(201);
    expect(res.body.review.provider.demo).toBe(true);
    expect(res.body.review.score).toBeLessThan(100);
    reviewId = res.body.review._id;
  });
  it("rejects invalid code input", async () => {
    const res = await request(app).post("/api/reviews").set("Authorization", `Bearer ${tokenA}`).send({ code: "", language: "java" });
    expect(res.status).toBe(400);
  });
  it("lists the owner's reviews with pagination info", async () => {
    const res = await request(app).get("/api/reviews").set("Authorization", `Bearer ${tokenA}`);
    expect(res.body.total).toBe(1);
    expect(res.body.reviews[0].id).toBe(reviewId);
    expect(res.body.reviews[0].code).toBeUndefined();
  });
  it("filters by language", async () => {
    const res = await request(app).get("/api/reviews?language=java").set("Authorization", `Bearer ${tokenA}`);
    expect(res.body.total).toBe(0);
  });
  it("does not let another user read, list or delete the review", async () => {
    const read = await request(app).get(`/api/reviews/${reviewId}`).set("Authorization", `Bearer ${tokenB}`);
    const del = await request(app).delete(`/api/reviews/${reviewId}`).set("Authorization", `Bearer ${tokenB}`);
    const list = await request(app).get("/api/reviews").set("Authorization", `Bearer ${tokenB}`);
    expect(read.status).toBe(404);
    expect(del.status).toBe(404);
    expect(list.body.total).toBe(0);
  });
  it("rejects an invalid review id", async () => {
    const res = await request(app).get("/api/reviews/not-an-id").set("Authorization", `Bearer ${tokenA}`);
    expect(res.status).toBe(400);
  });
});

describe("dashboard and learning use saved data", () => {
  it("shows real dashboard numbers", async () => {
    const res = await request(app).get("/api/dashboard/stats").set("Authorization", `Bearer ${tokenA}`);
    expect(res.body.totalReviews).toBe(1);
    expect(res.body.totalIssues).toBeGreaterThan(0);
  });
  it("shows an empty dashboard for a user with no reviews", async () => {
    const res = await request(app).get("/api/dashboard/stats").set("Authorization", `Bearer ${tokenB}`);
    expect(res.body.totalReviews).toBe(0);
  });
  it("recommends topics only from real review data", async () => {
    const a = await request(app).get("/api/learning/recommendations").set("Authorization", `Bearer ${tokenA}`);
    const b = await request(app).get("/api/learning/recommendations").set("Authorization", `Bearer ${tokenB}`);
    expect(a.body.topics.length).toBeGreaterThan(0);
    expect(b.body.hasData).toBe(false);
  });
  it("records practice progress once per question", async () => {
    const body = { topic: "security", questionId: "security-1", correct: true };
    await request(app).post("/api/learning/progress").set("Authorization", `Bearer ${tokenA}`).send(body);
    const again = await request(app).post("/api/learning/progress").set("Authorization", `Bearer ${tokenA}`).send(body);
    expect(again.body.completed).toBe(1);
    expect(again.body.correct).toBe(1);
  });
});

describe("deleting reviews", () => {
  it("lets the owner delete a review", async () => {
    const del = await request(app).delete(`/api/reviews/${reviewId}`).set("Authorization", `Bearer ${tokenA}`);
    expect(del.status).toBe(200);
    const after = await request(app).get(`/api/reviews/${reviewId}`).set("Authorization", `Bearer ${tokenA}`);
    expect(after.status).toBe(404);
  });
});

it("saves large TypeScript and filters it in history", async () => {
  const code = "const answer: number = 42;\n" + "// sample\n".repeat(8000);
  const auth = "Bearer " + tokenA;
  const saved = await request(app).post("/api/reviews").set("Authorization",auth).send({code,language:"typescript"});
  expect(saved.status).toBe(201);
  expect(saved.body.review.code).toBe(code);
  const history = await request(app).get("/api/reviews?language=typescript").set("Authorization",auth);
  expect(history.body.reviews[0].language).toBe("typescript");
});
