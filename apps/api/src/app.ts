import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { coursePackRoutes } from "./routes/course-packs";

export const app = new Hono();

app.use("*", logger());
app.use(
  "/api/*",
  cors({
    origin: process.env.WEB_ORIGIN ?? "http://localhost:5173",
  }),
);

app.get("/api/health", (c) => c.json({ ok: true }));
app.route("/api/course-packs", coursePackRoutes);

app.notFound((c) =>
  c.json({ error: { code: "NOT_FOUND", message: "接口不存在" } }, 404),
);

app.onError((error, c) => {
  console.error(error);
  return c.json(
    { error: { code: "INTERNAL", message: "服务器开小差了，请稍后再试" } },
    500,
  );
});
