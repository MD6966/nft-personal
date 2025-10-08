// const express = require("express");
// const cors = require("cors");
// require("dotenv").config();
// const { ethers } = require("ethers");
// const ABI = require("./abi.json");

// const app = express();
// app.use(express.json());
// app.use(cors());

// const PORT = 5000;

// // ------------------- CONFIG -------------------
// const CONTRACT_ADDRESS = "0x8311b9Ae3C713aA2d07856f1f7bF1321fE59eEb1"; // your contract
// const PRIVATE_KEY =
//   "0x58b9de8720b30be11227c71cd34923402fd7dc17168936940b234dd605320953"; // backend wallet private key (never expose publicly!)
// const RPC_URL = "https://rpc-amoy.polygon.technology"; // you can use Alchemy/Infura too

// // ------------------- PROVIDER & SIGNER -------------------
// const provider = new ethers.providers.JsonRpcProvider(RPC_URL);
// const wallet = new ethers.Wallet(PRIVATE_KEY, provider);
// const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, wallet);

// // ------------------- ROUTES -------------------

// // 📌 1. Get Contract Address
// app.get("/contract-address", (req, res) => {
//   res.json({ contractAddress: CONTRACT_ADDRESS });
// });

// // 📌 2. Mint NFT (ERC1155 / ERC721 depending on ABI)
// // app.post("/mint", async (req, res) => {
// //   try {
// //     const { address, tokenId, amount, tokenURI } = req.body;

// //     // Call contract function
// //    const tx = await contract.mintWithURI(
// //      String(address), // ensure string
// //      ethers.BigNumber.from(String(tokenId)), // ensure BigNumber
// //      ethers.BigNumber.from(String(amount)), // ensure BigNumber
// //      String(tokenURI) // ensure string
// //    );

// //     // Wait for confirmation
// //     const receipt = await tx.wait();

// //     res.json({
// //       success: true,
// //       txHash: receipt.transactionHash,
// //     });
// //   } catch (error) {
// //     console.error("Mint error:", error);
// //     res.status(500).json({
// //       success: false,
// //       error: error.message,
// //     });
// //   }
// // });
// app.post("/mint", async (req, res) => {
//   try {
//     const { address, tokenId, amount, tokenURI } = req.body;
//     // Get current gas fees
//     const feeData = await provider.getFeeData();
//     const tx = await contract.mintWithURI(
//       address,
//       ethers.BigNumber.from(String(tokenId)), // v5 BigNumber
//       ethers.BigNumber.from(String(amount)),
//       tokenURI,
//       {
//         // Set higher priority fee (25 Gwei)
//         maxPriorityFeePerGas: ethers.utils.parseUnits("2", "gwei"),
//         // Set higher max fee per gas
//         maxFeePerGas: feeData.maxFeePerGas.mul(2),
//         // Optional: set gas limit
//         gasLimit: ethers.BigNumber.from("300000"),
//       }
//     );
//     const receipt = await tx.wait();
//     res.json({
//       success: true,
//       txHash: receipt.transactionHash,
//     });
//   } catch (error) {
//     console.error("Mint error:", error);
//     res.status(500).json({
//       success: false,
//       error: error.message,
//     });
//   }
// });
// // 📌 3. Read balance of token
// app.post("/balance", async (req, res) => {
//   try {
//     const { address, tokenId } = req.body;
//     const balance = await contract.balanceOf(address, BigInt(tokenId));
//     res.json({ success: true, balance: balance.toString() });
//   } catch (error) {
//     res.status(500).json({ success: false, error: error.message });
//   }
// });

// // ------------------- START SERVER -------------------
// app.listen(PORT, () =>
//   console.log(`✅ Server running on http://localhost:${PORT}`)
// );

const express = require("express");
const cors = require("cors");
require("dotenv").config();
const { ethers } = require("ethers");
const ABI = require("./abi_7Oct.json");
const { default: axios } = require("axios");
const app = express();
app.use(express.json());
app.use(cors());
const PORT = 5000;
// ------------------- CONFIG -------------------
// const CONTRACT_ADDRESS = "0x86670a8E2Aa71Cd26F56d722118a455d86011102";
//const CONTRACT_ADDRESS = "0xD24BadF5e6395E9bd9B6D8edADc1272c57777efE";

// const CONTRACT_ADDRESS = "0x1f6EC3B7De70055B16e8BC540c6215DDAaB42EcB"; // your contract

// const CONTRACT_ADDRESS = "0xEc4af27f413aE6a84fa848C9bfb6e945a6AE3f2d"; // your contract
 const CONTRACT_ADDRESS = "0x54ae1737E6C3C74860725894A3bc304B36aD7981"; // your contract

const PRIVATE_KEY =
  "0x58b9de8720b30be11227c71cd34923402fd7dc17168936940b234dd605320953";
const RPC_URL = "https://rpc-amoy.polygon.technology";
// ------------------- PROVIDER & SIGNER -------------------
const provider = new ethers.providers.JsonRpcProvider(RPC_URL);
const wallet = new ethers.Wallet(PRIVATE_KEY, provider);
const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, wallet);
// ------------------- ROUTES -------------------
// 1. Get Contract Address
app.get("/contract-address", (req, res) => {
  res.json({ contractAddress: CONTRACT_ADDRESS });
});





let mintEvents = [];

// Subscribe once when server starts
contract.on("PublicMint", (buyer, tokenId, amount, paid, event) => {
  const log = {
    buyer,
    tokenId: tokenId.toString(),
    amount: amount.toString(),
    paid: ethers.formatEther(paid),
    txHash: event.transactionHash,
    blockNumber: event.blockNumber,
    timestamp: new Date().toISOString()
  };

  console.log("✅ Mint event detected:", log);

  // Save into memory
  mintEvents.push(log);
});

// API endpoint to fetch recent mint events
app.get("/mint-events", async (req, res) => {
  try {
    res.json({
      success: true,
      count: mintEvents.length,
      events: mintEvents
    });
  } catch (error) {
    console.error("Fetch events error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});






// 2. Mint NFT
app.post("/mintPublic", async (req, res) => {
  try {
    const { to, tokenId, amount, pricePerToken } = req.body;

    // Calculate total price
    const totalPrice =  ethers.BigNumber.from(String(tokenId));

    // Call contract
    const tx = await contract.mintPublic(to, tokenId, amount, {
      value: totalPrice, // send MATIC along
    });

    const receipt = await tx.wait();

    res.json({
      success: true,
      txHash: receipt.hash,
      blockNumber: receipt.blockNumber,
      tokenId,
      amount,
      paid: ethers.formatEther(totalPrice),
    });
  } catch (error) {
    console.error("mintPublic error:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});




app.post("/mint", async (req, res) => {
  try {
    const { address, tokenId, amount, tokenURI } = req.body;

    const feeData = await provider.getFeeData();
    const minTip = ethers.utils.parseUnits("25", "gwei");
    const maxPriorityFeePerGas =
      feeData.maxPriorityFeePerGas && feeData.maxPriorityFeePerGas.gte(minTip)
        ? feeData.maxPriorityFeePerGas
        : minTip;

    // Ensure base fee exists
    const baseMaxFeePerGas =
      feeData.maxFeePerGas || feeData.gasPrice || minTip.mul(2);

    // Max fee must always be >= priority fee
    const maxFeePerGas = baseMaxFeePerGas.gte(maxPriorityFeePerGas)
      ? baseMaxFeePerGas
      : maxPriorityFeePerGas.mul(2);

    const tx = await contract.mintWithURI(
      address,
      ethers.BigNumber.from(String(tokenId)),
      ethers.BigNumber.from(String(amount)),
      tokenURI,
      {
        maxPriorityFeePerGas,
        maxFeePerGas,
        gasLimit: ethers.BigNumber.from("300000"),
      }
    );
    const receipt = await tx.wait();
    console.log(receipt, "RRRRRRRRRRRR");
    res.json({ success: true, txHash: receipt.transactionHash });
  } catch (error) {
    console.error("Mint error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});
app.post("/mintBatch", async (req, res) => {
  try {
    const { to, tokenIds, amounts, tokenURIs } = req.body;
    // tokenIds, amounts, tokenURIs should be arrays
    // Validate array inputs
    if (
      !Array.isArray(tokenIds) ||
      !Array.isArray(amounts) ||
      !Array.isArray(tokenURIs)
    ) {
      return res.status(400).json({
        success: false,
        error: "tokenIds, amounts, tokenURIs must be arrays",
      });
    }
    if (
      tokenIds.length !== amounts.length ||
      tokenIds.length !== tokenURIs.length
    ) {
      return res.status(400).json({
        success: false,
        error: "tokenIds, amounts, and tokenURIs arrays must have same length",
      });
    }
    const feeData = await provider.getFeeData();
    const minTip = ethers.utils.parseUnits("25", "gwei");
    const maxPriorityFeePerGas =
      feeData.maxPriorityFeePerGas && feeData.maxPriorityFeePerGas.gte(minTip)
        ? feeData.maxPriorityFeePerGas
        : minTip;
    const baseMaxFeePerGas =
      feeData.maxFeePerGas || feeData.gasPrice || minTip.mul(2);
    const maxFeePerGas = baseMaxFeePerGas.gte(maxPriorityFeePerGas)
      ? baseMaxFeePerGas
      : maxPriorityFeePerGas.mul(2);
    // Convert tokenIds and amounts to BigNumbers
    const tokenIdsBN = tokenIds.map((id) => ethers.BigNumber.from(String(id)));
    const amountsBN = amounts.map((a) => ethers.BigNumber.from(String(a)));
    const tx = await contract.mintBatchWithURI(
      to,
      tokenIdsBN,
      amountsBN,
      tokenURIs,
      {
        maxPriorityFeePerGas,
        maxFeePerGas,
        gasLimit: ethers.BigNumber.from("600000"), // Need more gas for a batch
      }
    );
    const receipt = await tx.wait();
    console.log(receipt, "BATCH MINT RECEIPT");
    res.json({ success: true, txHash: receipt.transactionHash });
  } catch (error) {
    console.error("MintBatch error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});
// 3. Read balance of token
// app.post("/balance", async (req, res) => {
//   try {
//     const { address, tokenId } = req.body;
//     // Convert tokenId to BigNumber for consistency
//     const balance = await contract.balanceOf(
//       address,
//       ethers.BigNumber.from(String(tokenId))
//     );
//     res.json({ success: true, balance: balance.toString() });
//   } catch (error) {
//     res.status(500).json({ success: false, error: error.message });
//   }
// });
app.post("/createToken", async (req, res) => {
  try {
    const { id, max, priceInWei, priceInERC20, capPerWallet, txLimit, tokenURI } = req.body;

    // Send transaction (must be from contract owner)
    const tx = await contract.createToken(
      ethers.BigNumber.from(String(id)),
      ethers.BigNumber.from(String(max)),
      ethers.BigNumber.from(String(priceInWei)),
      ethers.BigNumber.from(String(priceInERC20)),
      ethers.BigNumber.from(String(capPerWallet)),
      ethers.BigNumber.from(String(txLimit)),
      String(tokenURI)
    );

    // Wait for confirmation
    const receipt = await tx.wait();

    res.json({
      success: true,
      txHash: receipt.transactionHash,
      tokenId: id,
    });
  } catch (error) {
    console.error("createToken error:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});


app.post("/setPrice", async (req, res) => {
  try {
    const { tokenId, priceWei } = req.body;

    if (!tokenId || !priceWei) {
      return res.status(400).json({
        success: false,
        error: "tokenId and priceWei are required",
      });
    }

    // Estimate gas for setPrice
    const estimatedGas = await contract.estimateGas.setPrice(
      ethers.BigNumber.from(String(tokenId)),
      ethers.BigNumber.from(String(priceWei))
    );

    // Add margin (+20%)
    const gasLimit = estimatedGas.mul(120).div(100);

    // Define EIP-1559 fees
    const maxPriorityFeePerGas = ethers.utils.parseUnits("30", "gwei");
    const maxFeePerGas = ethers.utils.parseUnits("100", "gwei");

    // Send transaction
    const tx = await contract.setPrice(
      ethers.BigNumber.from(String(tokenId)),
      ethers.BigNumber.from(String(priceWei)),
      {
        gasLimit,
        maxPriorityFeePerGas,
        maxFeePerGas,
      }
    );

    // Wait for confirmation
    const receipt = await tx.wait();

    res.json({
      success: true,
      tokenId,
      priceWei,
      message: `✅ Price for token ID ${tokenId} set to ${ethers.utils.formatUnits(
        priceWei,
        18
      )} MATIC`,
      transactionHash: receipt.transactionHash,
    });
  } catch (error) {
    console.error("setPrice error:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});



app.post("/balance", async (req, res) => {
  try {
    const { address, tokenId } = req.body;

    // ERC1155 balanceOf(address, tokenId)
    const balance = await contract.balanceOf(
      String(address),
      ethers.BigNumber.from(String(tokenId))
    );

    res.json({
      success: true,
      tokenId: tokenId,
      balance: balance.toString(),
      minted: balance.gt(0), // true if balance > 0
    });
  } catch (error) {
    console.error("BalanceOf error:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});



app.post("/setPriceWei", async (req, res) => {
  try {
    const { tokenId, priceWei } = req.body;
    // Estimate gas for setPriceWei
    const estimatedGas = await contract.estimateGas.setPriceWei(
      tokenId,
      priceWei
    );
    // Add margin, e.g. +20%
    const gasLimit = estimatedGas.mul(120).div(100);
    // Define safe tip & max fee
    const maxPriorityFeePerGas = ethers.utils.parseUnits("30", "gwei"); // adjust if needed
    const maxFeePerGas = ethers.utils.parseUnits("100", "gwei"); // adjust if needed
    // Send transaction with gas options
    const tx = await contract.setPriceWei(tokenId, priceWei, {
      gasLimit,
      maxPriorityFeePerGas,
      maxFeePerGas,
    });
    const receipt = await tx.wait();
    res.json({
      success: true,
      message: `Price for token ID ${tokenId} set to ${ethers.utils.formatUnits(
        priceWei,
        18
      )} MATIC`,
      transactionHash: receipt.transactionHash,
    });
  } catch (error) {
    console.error("Error setting price:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});


app.get("/price", async (req, res) => {
  try {
    const tokenId = req.query.tokenId;
    if (!tokenId) {
      return res.status(400).json({ success: false, error: "tokenId is required" });
    }

    const price = await contract.pricePerToken(
      ethers.BigNumber.from(String(tokenId))
    );

    res.json({
      success: true,
      tokenId: tokenId,
      price: price.toString()
    });
  } catch (error) {
    console.error("pricePerToken error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});


app.post("/batchTransfer", async (req, res) => {
  try {
    const { from, to, tokenIds, amounts, data } = req.body;
    // Input validation
    if (!from || !to || !Array.isArray(tokenIds) || !Array.isArray(amounts)) {
      return res.status(400).json({
        success: false,
        error:
          "Invalid input. `from`, `to`, `tokenIds[]`, `amounts[]` required.",
      });
    }
    if (tokenIds.length !== amounts.length) {
      return res.status(400).json({
        success: false,
        error: "`tokenIds` and `amounts` arrays must be same length.",
      });
    }
    // Optional: default data to "0x" if not provided
    const dataBytes = data && typeof data === "string" ? data : "0x";
    // Optionally check or set gas fees here
    const feeData = await provider.getFeeData();
    // For example:
    const minTip = ethers.utils.parseUnits("25", "gwei");
    const maxPriorityFeePerGas =
      feeData.maxPriorityFeePerGas && feeData.maxPriorityFeePerGas.gte(minTip)
        ? feeData.maxPriorityFeePerGas
        : minTip;
    const baseMaxFeePerGas =
      feeData.maxFeePerGas || feeData.gasPrice || minTip.mul(2);
    const maxFeePerGas = baseMaxFeePerGas.gte(maxPriorityFeePerGas)
      ? baseMaxFeePerGas
      : maxPriorityFeePerGas.mul(2);
    // Convert arrays to BigNumber
    const tokenIdsBN = tokenIds.map((id) => ethers.BigNumber.from(String(id)));
    const amountsBN = amounts.map((a) => ethers.BigNumber.from(String(a)));
    // Call the safeBatchTransferFrom function
    const tx = await contract.safeBatchTransferFrom(
      from,
      to,
      tokenIdsBN,
      amountsBN,
      dataBytes,
      {
        maxPriorityFeePerGas,
        maxFeePerGas,
        gasLimit: ethers.BigNumber.from("500000"), // adjust gas limit as needed
      }
    );
    const receipt = await tx.wait();
    res.json({
      success: true,
      txHash: receipt.transactionHash,
    });
  } catch (error) {
    console.error("batchTransfer error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});
app.get("/nft/:id", async (req, res) => {
  try {
    const tokenId = req.params.id;
    const uri = await contract.uri(tokenId);
    res.json({ tokenId, uri });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/supply/:id", async (req, res) => {
  try {
    const tokenId = req.params.id;
    const supply = await contract.totalSupply(tokenId);
    res.json({ tokenId, totalSupply: supply.toString() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// app.get("/uri/:id", async (req, res) => {
//   try {
//     const tokenId = req.params.id;
//     const uri = await contract.uri(tokenId);
//     res.json({ tokenId, uri });
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });


app.get("/uri/:id", async (req, res) => {
  try {
    const tokenId = req.params.id;

    // Fetch URI
    const uri = await contract.uri(tokenId);

    // Fetch price in Wei
    const priceWei = await contract.pricePerToken(tokenId);

    // Convert to MATIC/POL (18 decimals)
    const priceMatic = ethers.utils.formatEther(priceWei);

    res.json({
      tokenId,
      uri,
      priceWei: priceWei.toString(),
      priceMatic
    });
  } catch (err) {
    console.error("Error fetching URI and price:", err);
    res.status(500).json({ error: err.message });
  }
});



// app.post("/set-token-uri", async (req, res) => {
//   try {
//     const { tokenId, tokenURI } = req.body;
//     if (!tokenId || !tokenURI) {
//       return res
//         .status(400)
//         .json({ error: "tokenId and tokenURI are required" });
//     }
//     const tx = {
//       to: contract.address,
//       data: contract.interface.encodeFunctionData("setTokenURI", [
//         tokenId,
//         tokenURI,
//       ]),
//       maxPriorityFeePerGas: ethers.utils.parseUnits("3", "gwei"),
//       maxFeePerGas: ethers.utils.parseUnits("30", "gwei"),
//       gasLimit: 500000,
//       nonce: await provider.getTransactionCount(wallet.address),
//       chainId: (await provider.getNetwork()).chainId,
//     };

//     // const receipt = await tx.wait();
//     res.json({
//       success: true,
//       // transactionHash: receipt.transactionHash,
//       tokenId,
//       newURI: tokenURI,
//     });
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });
app.post("/set-token-uri", async (req, res) => {
  try {
    const { tokenId, tokenURI } = req.body;
    if (!tokenId || !tokenURI) {
      return res
        .status(400)
        .json({ error: "tokenId and tokenURI are required" });
    }

    // ------------------- Get dynamic gas fees -------------------
    const feeData = await provider.getFeeData();
    const minTip = ethers.utils.parseUnits("25", "gwei"); // minimum network tip
    const maxPriorityFeePerGas =
      feeData.maxPriorityFeePerGas && feeData.maxPriorityFeePerGas.gte(minTip)
        ? feeData.maxPriorityFeePerGas
        : minTip;

    const baseMaxFeePerGas =
      feeData.maxFeePerGas || feeData.gasPrice || minTip.mul(2);

    const maxFeePerGas = baseMaxFeePerGas.gte(maxPriorityFeePerGas)
      ? baseMaxFeePerGas
      : maxPriorityFeePerGas.mul(2);

    // ------------------- Send transaction -------------------
    const tx = await contract.setTokenURI(tokenId, tokenURI, {
      maxPriorityFeePerGas,
      maxFeePerGas,
      gasLimit: 500000,
    });

    const receipt = await tx.wait();

    res.json({
      success: true,
      transactionHash: receipt.transactionHash,
      tokenId,
      newURI: tokenURI,
    });
  } catch (err) {
    console.error("setTokenURI error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/setMaxSupply', async (req, res) => {
  try {
    const { tokenId, maxSupply } = req.body;
    const tx = await contract.setMaxSupply(tokenId, maxSupply);
    await tx.wait();
    res.json({
      success: true,
      message: `Max supply for token ID ${tokenId} set to ${maxSupply}`,
      transactionHash: tx.hash,
    });
  } catch (error) {
    console.error('Error setting max supply:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

app.get("/getPriceWei/:tokenId", async (req, res) => {
  try {
    const tokenId = req.params.tokenId;
    const priceWei = await contract.priceWei(tokenId);
    // convert to human readable (ETH/MATIC) – assuming 18 decimals
    const priceEth = ethers.utils.formatUnits(priceWei, 18);
    res.json({
      success: true,
      tokenId,
      priceWei: priceWei.toString(),
      priceEth,
    });
  } catch (error) {
    console.error("Error getting priceWei:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});
app.get("/getPriceERC20/:tokenId", async (req, res) => {
  try {
    const tokenId = req.params.tokenId;
    const priceERC = await contract.priceERC20(tokenId);
    // depending on ERC20 decimals, you may want to convert
    // assume token has 18 decimals too
    const priceERC20Formatted = ethers.utils.formatUnits(priceERC, 18);
    res.json({
      success: true,
      tokenId,
      priceERC20: priceERC.toString(),
      priceERC20Formatted,
    });
  } catch (error) {
    console.error("Error getting priceERC20:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

app.get("/getTokenInfo/:tokenId", async (req, res) => {
  try {
    const tokenId = req.params.tokenId;
    const uri = await contract.uri(tokenId);
    const supply = await contract.totalSupply(tokenId);
    res.json({
      success: true,
      tokenId,
      uri,
      supply: supply.toString(),
    });
  } catch (error) {
    console.error("Error getting token info:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});
app.get("/remainingSupply/:tokenId", async (req, res) => {
  try {
    const tokenId = req.params.tokenId;
    const max = await contract.maxSupply(tokenId);
    const current = await contract.totalSupply(tokenId);
    let remaining;
    if (max.eq(0)) {
      // if max = 0, means “no max set” (unlimited)
      remaining = ethers.constants.MaxUint256;
    } else {
      if (current.gte(max)) {
        remaining = ethers.BigNumber.from(0);
      } else {
        remaining = max.sub(current);
      }
    }
    res.json({
      success: true,
      tokenId,
      maxSupply: max.toString(),
      currentSupply: current.toString(),
      remaining: remaining.toString(),
    });
  } catch (error) {
    console.error("Error getting remaining supply:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});



//---------------------------------------------//

const CROSSMINT_API_KEY = "sk_staging_65ykFvvyj6wPbXhpQL7JH1m4FPagFi6TFKjMrgwvHyquMob5kZZdSNjVSfzhaSmRuqmiEWKeTCCgjfEjXwysV9QCTZqaohEJLasJC3KJqbutQyMDELds9uY3TYvTBXBScBB7ynDy52cMNPpdPm5Zw7kRSfEXrGs3dQx28nsGKeUy9eqHpoeQwj5KPKdkt9ZpnEU48BMuGaRnou6c5WFu8Gq7";

app.post("/create-order", async (req, res) => {
  try {
    // Example payload (can also come from req.body)
    const payload = {
      locale: "en-US",
      payment: {
        method: "stripe-payment-element",
      },
      lineItems: {
        collectionLocator: "crossmint:c4db4b19-0771-4179-960a-1e2d55fccc82",
        callData: {
          totalPrice: "0.5", // must match contract price
          tokenId: "11",
          amount: "1",
        },
      },
      recipient: {
        physicalAddress: {
          name: "ruhan",
          line1: "Office # 813, Floor 8, Al Hafeez Executive, Gulberg III",
          city: "Lahore",
          postalCode: "54660",
          country: "PK",
          state: "Punjab",
        },
        email: "contact@saeedantechpvt.com",
      },
    };

    const response = await axios.post(
      "https://staging.crossmint.com/api/2022-06-09/orders",
      payload,
      {
        headers: {
          "Content-Type": "application/json",
          "X-API-KEY": CROSSMINT_API_KEY,
        },
      }
    );

    res.json(response.data);
  } catch (error) {
    console.error(error.response?.data || error.message);
    res
      .status(500)
      .json({ error: true, message: error.response?.data || error.message });
  }
});




//-------------------------------------------------------



app.post("/disburse", async (req, res) => {
  try {
    const { merchantWallet, merchantAmount, userWallet, userAmount } = req.body;

    if (!merchantWallet || !merchantAmount || !userWallet || !userAmount) {
      return res.status(400).json({
        success: false,
        error: "Missing required parameters",
      });
    }

    // Estimate gas
    const estimatedGas = await contract.estimateGas.disbursePayment(
      merchantWallet,
      ethers.BigNumber.from(String(merchantAmount)),
      userWallet,
      ethers.BigNumber.from(String(userAmount))
    );

    // Add a margin (e.g., +20%)
    const gasLimit = estimatedGas.mul(120).div(100);

    // Safe gas fee configs for Polygon Amoy
    const maxPriorityFeePerGas = ethers.utils.parseUnits("30", "gwei"); // tip
    const maxFeePerGas = ethers.utils.parseUnits("100", "gwei"); // max total

    // Send tx with gas options
    const tx = await contract.disbursePayment(
      merchantWallet,
      ethers.BigNumber.from(String(merchantAmount)),
      userWallet,
      ethers.BigNumber.from(String(userAmount)),
      {
        gasLimit,
        maxPriorityFeePerGas,
        maxFeePerGas,
      }
    );

    const receipt = await tx.wait();

    res.json({
      success: true,
      txHash: receipt.transactionHash,
      merchantWallet,
      merchantAmount: merchantAmount.toString(),
      userWallet,
      userAmount: userAmount.toString(),
    });
  } catch (error) {
    console.error("disbursePayment error:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

app.get("/", (req, res) => {
  res.send("Hello from server");
});




// ------------------- START SERVER -------------------
app.listen(PORT, () =>
  console.log(`Server running on http://localhost:${PORT}`)
);
