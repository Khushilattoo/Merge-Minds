export default {
  test: {
    environment: "node",
    // AI_API_KEY is empty on purpose, so tests always use demo mode (no real AI calls)
    env: { JWT_SECRET: "test-secret", AI_API_KEY: "", NODE_ENV: "test" },
  },
};
