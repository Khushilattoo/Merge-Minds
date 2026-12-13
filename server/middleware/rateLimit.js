import rateLimit from "express-rate-limit";

// Limits how many requests one IP address can make.
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  message: { message: "Too many attempts. Please try again in a few minutes" },
});

// AI calls cost money, so we limit them more strictly.
export const aiLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 40,
  message: { message: "AI limit reached for this hour. Please try again later" },
});

export const demoLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 60,
  message: { message: "Demo limit reached. Please try again later" },
});
