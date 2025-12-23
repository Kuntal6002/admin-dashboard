import express from "express";
import authRoutes from "./routes/auth.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import paymentRoutes from "./routes/payment.routes.js";
import webhookRoutes from "./routes/webhook.routes.js";
import { authenticate } from "./middlewares/auth.middleware.js";
import { authorize } from "./middlewares/authorize.middleware.js";
import { errorHandler } from "./middlewares/error.middleware.js";

const app = express();

app.use("/webhooks/stripe", express.raw({ type: "application/json" }));

app.use(express.json());

app.get("/health", (req, res) => {
  res.send({ status: "OK" });
});

app.get("/me", authenticate, (req, res) => {
  res.send({ user: req.user });
});

app.get("/admin/dashboard", authenticate, authorize("admin"), (req, res) => {
  res.json({ message: "Welcome Admin" });
});

app.use("/auth", authRoutes);

app.use("/admin", adminRoutes);

app.use("/payments", paymentRoutes);

app.use("/webhooks", webhookRoutes);

app.use(errorHandler);

export default app;
