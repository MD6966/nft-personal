const express = require("express");
const bodyParser = require("body-parser");
const { createThirdwebClient, getContract } = require("thirdweb");
const { mintTo, mintBatchTo } = require("thirdweb/extensions/erc1155");
const cors = require("cors")
const app = express();
app.use(cors())
app.use(bodyParser.json());

const client = createThirdwebClient({
  secretKey: "c5e59c8f583dbf223c13728db125e7ff",
});

const contractAddress = "0x8311b9Ae3C713aA2d07856f1f7bF1321fE59eEb1";

app.post("/api/checkout", async (req, res) => {
  const { items, userId, orderId } = req.body;

  try {
    const contract = await getContract({ client, address: contractAddress });

    if (items.length > 1) {
      // ✅ batch mint
      await mintBatchTo({
        contract,
        to: "0xA929d6Fa9eb710fF6CEC4f44De48294e12f4DD73",
        tokenIds: items.map((i) => i.tokenId),
        quantities: items.map((i) => i.qty),
        metadata: items.map((i) => ({
          name: i.name,
          image: i.imageUrl,
        })),
      });
    } else if (items.length === 1) {
      // ✅ single mint
      const item = items[0];
      await mintTo({
        contract,
        to: buyerWallet,
        tokenId: item.tokenId,
        quantity: item.qty,
        metadata: {
          name: item.name,
          image: item.imageUrl,
        },
      });
    }

    res.json({ success: true, message: "Mint successful!" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

app.listen(4000, () =>
  console.log("✅ Server running on http://localhost:4000")
);
