const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const Stripe = require("stripe");

// Load environment variables
dotenv.config();

const app = express();
const port = process.env.PORT || 4242;

// ✅ Initialize Stripe right after dotenv.config()
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// Middleware
app.use(
  cors({
    origin: process.env.FRONTEND_ORIGIN,
  })
);
app.use(express.json());

// Routes
app.post("/create-checkout-session", async (req, res) => {
  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "inr",
            product_data: { name: "Practice Payment" },
            unit_amount: 5000, // ₹50 = 5000 paise
          },
          quantity: 1,
        },
      ],
      success_url: `${process.env.FRONTEND_ORIGIN}/success.html`,
      cancel_url: `${process.env.FRONTEND_ORIGIN}/cancel.html`,
    });

    res.json({ url: session.url });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

// Start server
app.listen(port, () => {
  console.log(`✅ Server running on http://localhost:${port}`);
});
