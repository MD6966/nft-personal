const express = require("express");
const cors = require("cors");
require("dotenv").config();
const app = express();
app.use(express.json());
app.use(cors());
const PORT = 5000;
const sha1 = require("js-sha1");
const { default: axios } = require("axios");

// b2fee96957ff9346943f7537c0627a677ffd44fb

function getMerSign(appId, appSecret, timestamp) {
  return sha1(appId + appSecret + String(timestamp));
}

app.post("/generate-sign", (req, res) => {
  const { appId, appSecret } = req.body;

  if (!appId || !appSecret) {
    return res
      .status(400)
      .json({ error: "appId, appSecret aur timestamp required hain" });
  }
  const timestamp = Date.now()

  const signature = getMerSign(appId, appSecret, timestamp);
  res.json({ signature });
});

// app.post("/get-token", async (req, res) => {
//   const { email, appId, sign } = req.body;

//   if (!appId || !sign || !email) {
//     return res
//       .status(400)
//       .json({ error: "appId, sign aur email required hain" });
//   }

//   const timestamp = Date.now();

//   try {
//     // call external API
//     const response = await axios.post(
//       "https://api-nft-sbx.alchemytech.cc/nft/openapi/merchant/getToken",
//       { email }, // ✅ body me sirf email
//       {
//         headers: {
//           appId,
//           timestamp,
//           sign,
//         },
//       }
//     );

//     // return external API response
//     res.json(response.data);
//   } catch (err) {
//     console.error(err.message);
//     res.status(500).json({ error: "External API call failed" });
//   }
// });


// ------------------- START SERVER -------------------
app.post("/get-token", async (req, res) => {
  const { email, appId, appSecret } = req.body;

  if (!appId || !appSecret || !email) {
    return res
      .status(400)
      .json({ error: "appId, appSecret aur email required hain" });
  }

  // same timestamp
  const timestamp = Date.now();
  const sign = getMerSign(appId, appSecret, timestamp);

  try {
    const response = await axios.post(
      "https://api-nft-sbx.alchemytech.cc/nft/openapi/merchant/getToken",
      { email },
      {
        headers: {
          appId,
          timestamp,
          sign,
        },
      }
    );

    res.json(response.data);
  } catch (err) {
    console.error(err.response?.data || err.message);
    res.status(500).json({ error: "External API call failed" });
  }
});

app.post("/fiat/list", async (req, res) => {
  const { appId, appSecret } = req.body;

  if (!appId || !appSecret) {
    return res
      .status(500)
      .json({ error: "APP_ID aur APP_SECRET env file me set karein" });
  }

  const timestamp = Date.now(); // ✅ 13 digit timestamp
  const sign = getMerSign(appId, appSecret, timestamp);

  try {
    const response = await axios.get(
      "https://api-nft-sbx.alchemytech.cc/nft/openapi/fiat/list",
      {
        headers: {
          appId,
          timestamp,
          sign,
        },
        // ✅ agar koi query params dene hain to yahan likho
        params: req.query,
      }
    );

    res.json(response.data);
  } catch (err) {
    console.error("Error calling fiat/list:", err.message);
    const status = err.response ? err.response.status : 500;
    const data = err.response
      ? err.response.data
      : { error: "External API call failed" };
    res.status(status).json(data);
  }
});

app.post("/trade/order", async (req, res) => {
  const { appId, appSecret, accessToken } = req.body;

  if (!appId || !appSecret || !accessToken) {
    return res
      .status(400)
      .json({ error: "appId, appSecret aur accessToken required hain" });
  }

  const timestamp = Date.now(); // ✅ 13 digit timestamp
  const sign = getMerSign(appId, appSecret, timestamp);

  try {
    const response = await axios.post(
      "https://api-nft-sbx.alchemytech.cc/nft/openapi/trade/order",
      {
        // ✅ static body
        fiat: "EUR",
        merchantOrderNo: "175566148107898544",
        amount: "6",
        type: "MARKET",
        uniqueId: "007",
        quantity: "1",
        payWayCode: "10009",
        appId: "t2D3213Nr78PMJ9g",
        name: "test",
        callbackUrl: "https://google.com/product/webhooktest.php",
        redirectUrl: "https://www.google.com",
        picture:
          "https://static.alchemypay.org/alchemypay/crypto-images/NFT.png",
      },
      {
        headers: {
          "access-token": accessToken,
          appId,
          timestamp,
          sign,
        },
      }
    );

    res.json(response.data);
  } catch (err) {
    console.error("Error calling trade/order:", err.message);
    const status = err.response ? err.response.status : 500;
    const data = err.response
      ? err.response.data
      : { error: "External API call failed" };
    res.status(status).json(data);
  }
});


app.listen(PORT, () =>
  console.log(`Server running on http://localhost:${PORT}`)
);


