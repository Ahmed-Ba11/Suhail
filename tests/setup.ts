/**
 * Gemini quota guard: every test run uses a mocked Gemini. The real key is removed unless the live evals
 * were started on purpose with `npm run eval:agent` (which sets SUHAIL_LIVE_EVALS=1).
 */
if (process.env.SUHAIL_LIVE_EVALS !== "1") delete process.env.GEMINI_API_KEY;
