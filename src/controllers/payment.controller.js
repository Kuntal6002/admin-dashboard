import Stripe from "stripe";
import { v4 as uuid } from "uuid";
import pool from "../db/index.js";
import { createPaymentSchema } from "../schemas/payment.schema.js";
import { logger } from "../utils/pino.js";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export const createPaymentIntent = async (req, res) => {
  const parsed = createPaymentSchema.safeParse(req.body);

  if (!parsed.success) {
    throw {
      statusCode: 400,
      message: "Invalid Payment request",
    };
  }

  const {amount} = parsed.data;

  logger.info({ userId: req.user.sub, amount }, "Creating payment intent");

  const paymentIntent = await stripe.paymentIntents.create({
    amount,
    currency: "usd",
    metadata: {
      userId: req.user.sub,
    },
  });

  await pool.query(
    `
    INSERT INTO payments
  (id, user_id, stripe_payment_intent_id, amount, status)
VALUES ($1, $2, $3, $4, $5)
`,
    [uuid(), req.user.sub, paymentIntent.id, amount, paymentIntent.status]
  );

  res.json({
    clientSecret: paymentIntent.client_secret,
  });
};
