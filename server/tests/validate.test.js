import { describe, it, expect } from "vitest";
import { validateCodeInput, validateRegister, validateLogin, MAX_CODE_LENGTH } from "../utils/validate.js";

describe("code submission validation", () => {
  it("accepts good input", () => {
    const result = validateCodeInput({ code: "let a = 1;", language: "javascript", title: " Test " });
    expect(result.error).toBeUndefined();
    expect(result.value.title).toBe("Test");
  });
  it("rejects empty code", () => {
    expect(validateCodeInput({ code: "   ", language: "java" }).error).toBeDefined();
  });
  it("rejects code that is too long", () => {
    expect(validateCodeInput({ code: "a".repeat(MAX_CODE_LENGTH + 1), language: "java" }).error).toMatch(/too long/);
  });
  it("rejects unsupported languages", () => {
    expect(validateCodeInput({ code: "x", language: "ruby" }).error).toBeDefined();
  });
  it("rejects non-string code (object injection)", () => {
    expect(validateCodeInput({ code: { $gt: "" }, language: "java" }).error).toBeDefined();
  });
});

describe("register and login validation", () => {
  it("accepts a good registration and lowercases the email", () => {
    const r = validateRegister({ name: "Asha", email: "ASHA@Example.com", password: "password123" });
    expect(r.value.email).toBe("asha@example.com");
  });
  it("rejects a short password", () => {
    expect(validateRegister({ name: "Asha", email: "a@b.co", password: "123" }).error).toBeDefined();
  });
  it("rejects a bad email", () => {
    expect(validateRegister({ name: "Asha", email: "not-an-email", password: "password123" }).error).toBeDefined();
  });
  it("rejects login with an object as email", () => {
    expect(validateLogin({ email: { $ne: null }, password: "x" }).error).toBeDefined();
  });
});
