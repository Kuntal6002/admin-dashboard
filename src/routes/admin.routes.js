import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/authorize.middleware.js";
import {
  listUsers,
  updateUserRole,
  softDeleteUser
} from "../controllers/admin.controller.js";
import { listPayments } from "../controllers/admin.payment.controller.js";


const router = Router();

router.use(authenticate);
router.use(authorize("admin"));

//admin actions
router.get("/users",listUsers);
router.get("/payments", listPayments);
router.patch("/users/:id/role",updateUserRole);
router.delete("/users/:id",softDeleteUser);

export default router;
