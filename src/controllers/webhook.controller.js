import Stripe from "stripe";
import pool from "../db/index.js";
import { logger } from "../utils/pino.js";

export const handleStripeWebhook = async (req, res) => {
  const sig = req.headers["stripe-signature"];

  let event;

  try {
    event = Stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    logger.error("Webhook signature failed");
    return res.status(400).json({ message: "webhook error" });
  }

  logger.info({ type: event.type }, "Stripe webhook received");

  logger.info({ eventType: event.type }, "Received event type");


  switch (event.type) {
    case "payment_intent.succeeded": {
      const paymentIntent = event.data.object;
      await pool.query(
        `UPDATE payments
        SET status=$1
        WHERE stripe_payment_intent_id=$2
        `,
        [paymentIntent.status, paymentIntent.id]
      );
      logger.info({ paymentIntentId: paymentIntent.id }, "Payment Succeded");
      break;
    }
    case "payment_intent.payment_failed":
      {
        const paymentIntent = event.data.object;
        await pool.query(
          `UPDATE payments
        SET status=$1
        WHERE stripe_payment_intent_id=$2
        `,
          [paymentIntent.status, paymentIntent.id]
        );

        logger.warn({ paymentIntent: paymentIntent.id }, "Payment Failed");
      }
      break;
    default:
      logger.debug({ type: event.type }, "Unhandled webhook event");
  }

  res.json({ received: true });
};
