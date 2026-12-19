// Simple input checks. Each function returns { error } or { value }.

export const LANGUAGES = ["javascript", "typescript", "html", "css", "java", "python", "cpp"];
export const MAX_CODE_LENGTH = 100000;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateCodeInput(body = {}) {
  const { code, language, title } = body;
  if (typeof code !== "string" || code.trim().length === 0) {
    return { error: "Please enter some code to review" };
  }
  if (code.length > MAX_CODE_LENGTH) {
    return { error: `Code is too long (maximum ${MAX_CODE_LENGTH} characters)` };
  }
  if (!LANGUAGES.includes(language)) {
    return { error: "Language must be one of: " + LANGUAGES.join(", ") };
  }
  const cleanTitle = typeof title === "string" ? title.trim().slice(0, 100) : "";
  return { value: { code, language, title: cleanTitle } };
}

export function validateRegister(body = {}) {
  const { name, email, password } = body;
  if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 60) {
    return { error: "Name must be 2 to 60 characters" };
  }
  if (typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) {
    return { error: "Please enter a valid email address" };
  }
  if (typeof password !== "string" || password.length < 8 || password.length > 72) {
    return { error: "Password must be 8 to 72 characters" };
  }
  return { value: { name: name.trim(), email: email.trim().toLowerCase(), password } };
}

export function validateLogin(body = {}) {
  const { email, password } = body;
  if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
    return { error: "Email and password are required" };
  }
  return { value: { email: email.trim().toLowerCase(), password } };
}
