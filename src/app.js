import express from 'express';
import authRoutes from './routes/auth.routes.js';
import adminRoutes from './routes/admin.routes.js'
import { authenticate } from './middlewares/auth.middleware.js';
import { authorize } from './middlewares/authorize.middleware.js';

const app = express();

app.use(express.json());

app.get('/health', (req, res) => {
  res.send({ status: 'OK' });
})

app.get('/me',  authenticate, (req, res) => {
  res.send({ user: req.user });
});

app.get(
  "/admin/dashboard",
  authenticate,
  authorize("admin"),
  (req, res) => {
    res.json({ message: "Welcome Admin" });
  }
);

app.use('/auth', authRoutes);

app.use('/admin',adminRoutes)

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Internal server error" });
});

export default app;
