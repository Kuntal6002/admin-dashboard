import {Router} from 'express';
import { authenticate } from "../middlewares/auth.middleware.js";
import {createPaymentIntent} from "../controllers/payment.controller.js"

const router = Router();

router.post("/create-intent",authenticate,createPaymentIntent);

export default router;
