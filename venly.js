// server.js
const express = require("express");
const axios = require("axios");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(express.json());

// Allow only your frontend (better than '*')
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "*",
  })
);

const TOKEN_URL =
  "https://login-sandbox.venly.io/auth/realms/Arkane/protocol/openid-connect/token";
const CHECKOUT_URL = "https://api-pay-sandbox.venly.io/checkout/sessions";

// Simple in-memory token cache
let tokenCache = {
  token: null,
  expiresAt: 0,
};

async function getAccessToken() {
  // return cached if valid
  if (tokenCache.token && Date.now() < tokenCache.expiresAt) {
    return tokenCache.token;
  }

  const params = new URLSearchParams();
  params.append("grant_type", "client_credentials");
  params.append("client_id", process.env.VENLY_CLIENT_ID);
  params.append("client_secret", process.env.VENLY_CLIENT_SECRET);

  const resp = await axios.post(TOKEN_URL, params.toString(), {
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
  });

  const accessToken = resp.data.access_token;
  const expiresIn = resp.data.expires_in || 300; // seconds

  // cache with small safety margin (-30s)
  tokenCache.token = accessToken;
  tokenCache.expiresAt = Date.now() + (expiresIn - 30) * 1000;

  return accessToken;
}

/**
 * POST /api/create-checkout
 * body: { productName, amount, currency, success_url?, cancel_url? }
 */
app.post("/api/create-checkout", async (req, res) => {
  try {
    const { productName, amount, currency, success_url, cancel_url } = req.body;

    if (!productName || !amount || !currency) {
      return res
        .status(400)
        .json({ error: "productName, amount and currency are required" });
    }

    const token = await getAccessToken();

    const payload = {
      line_items: [
        {
          price_data: {
            product_data: { name: productName },
            unit_amount: amount, // e.g. 2000 for €20
            currency: currency,
          },
          quantity: 1,
        },
      ],
      success_url: success_url || `${process.env.FRONTEND_URL}/success`,
      cancel_url: cancel_url || `${process.env.FRONTEND_URL}/cancel`,
      mode: "payment",
    };

    const checkoutRes = await axios.post(CHECKOUT_URL, payload, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    // Venly returns 'id' and 'url' in the create response — send both
    return res.json({
      id: checkoutRes.data.id,
      url: checkoutRes.data.url,
      raw: checkoutRes.data,
    });
  } catch (err) {
    console.error("create-checkout error:", err.response?.data || err.message);
    const status = err.response?.status || 500;
    const data = err.response?.data || { message: err.message };
    res.status(status).json({ error: data });
  }
});

/**
 * GET /api/checkout/status/:sessionId
 * -> checks session status (optional)
 */
app.get("/api/checkout/status/:sessionId", async (req, res) => {
  try {
    const token = await getAccessToken();
    const sessionId = req.params.sessionId;
    const resp = await axios.get(`${CHECKOUT_URL}/${sessionId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    res.json(resp.data);
  } catch (err) {
    console.error("status error:", err.response?.data || err.message);
    res.status(500).json({ error: err.response?.data || err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server listening on ${PORT}`));
