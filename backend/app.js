// app.js
const express = require("express");
const axios = require("axios");
const crypto = require("crypto");
const dotenv = require("dotenv");
const cors = require("cors");

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

const API_BASE = "https://testnet.binance.vision/api/v3";
const API_KEY = process.env.API_KEY;
const API_SECRET = process.env.API_SECRET;

// Tạo signature HMAC SHA256
const signQuery = (queryString) => {
    return crypto.createHmac("sha256", API_SECRET).update(queryString).digest("hex");
};

app.get("/trade-history", async (req, res) => {
    const {symbol} = req.query;
    const timestamp = Date.now();
    const queryString = `symbol=${symbol}&timestamp=${timestamp}`;
    const signature = signQuery(queryString);

    try {
        const response = await axios.get(`${API_BASE}/myTrades?${queryString}&signature=${signature}`, {
            headers: {"X-MBX-APIKEY": API_KEY}
        });

        const sorted = response.data.sort((a, b) => b.time - a.time);

        res.json(sorted);
    } catch (err) {
        console.error(err.response?.data || err.message);
        res.status(500).json({error: err.response?.data || err.message});
    }
});

app.get("/open-orders", async (req, res) => {
    const {symbol} = req.query;
    const timestamp = Date.now();
    const queryString = `symbol=${symbol}&timestamp=${timestamp}`;
    const signature = signQuery(queryString);

    try {
        const response = await axios.get(`${API_BASE}/openOrders?${queryString}&signature=${signature}`, {
            headers: {"X-MBX-APIKEY": API_KEY}
        });
        res.json(response.data);
    } catch (err) {
        console.error(err.response?.data || err.message);
        res.status(500).json({error: err.response?.data || err.message});
    }
});

app.get("/order", async (req, res) => {
    const {symbol, orderId} = req.query;
    const timestamp = Date.now();
    const queryString = `symbol=${symbol}&orderId=${orderId}&timestamp=${timestamp}`;
    const signature = signQuery(queryString);

    try {
        const response = await axios.get(`${API_BASE}/order?${queryString}&signature=${signature}`, {
            headers: {"X-MBX-APIKEY": API_KEY}
        });
        res.json(response.data);
    } catch (err) {
        console.error(err.response?.data || err.message);
        res.status(500).json({error: err.response?.data || err.message});
    }
});

app.get("/exchange-info", async (req, res) => {
    try {
        const response = await axios.get(`${API_BASE}/exchangeInfo`);
        res.json(response.data);
    } catch (err) {
        console.error(err.response?.data || err.message);
        res.status(500).json({error: err.response?.data || err.message});
    }
});

// Lấy thông tin symbol (bao gồm filters) để frontend check LOT_SIZE
app.get("/symbol-info", async (req, res) => {
    const {symbol} = req.query;

    if (!symbol) {
        return res.status(400).json({error: "symbol is required"});
    }

    try {
        const response = await axios.get(`${API_BASE}/exchangeInfo`);
        const symbolInfo = response.data.symbols.find(s => s.symbol === symbol);

        if (!symbolInfo) {
            return res.status(404).json({error: "Symbol not found"});
        }

        res.json(symbolInfo);
    } catch (err) {
        console.error("Error fetching symbol info:", err.response?.data || err.message);
        res.status(500).json({error: err.response?.data || err.message});
    }
});

app.get("/server-time", async (req, res) => {
    try {
        const response = await axios.get(`${API_BASE}/time`);
        res.json(response.data);
    } catch (err) {
        console.error(err.response?.data || err.message);
        res.status(500).json({error: err.response?.data || err.message});
    }
});

app.post("/cancel-order", async (req, res) => {
    const {symbol, orderId} = req.body;

    if (!symbol || !orderId) {
        return res.status(400).json({error: "symbol và orderId bắt buộc"});
    }

    console.log("Cancel Order Request:", {symbol, orderId});

    const timestamp = Date.now();
    const queryString = `symbol=${symbol}&orderId=${orderId}&timestamp=${timestamp}`;
    const signature = signQuery(queryString);

    try {
        const response = await axios.delete(`${API_BASE}/order?${queryString}&signature=${signature}`, {
            headers: {"X-MBX-APIKEY": API_KEY}
        });
        console.log("Cancel Response:", response.data);
        res.json(response.data);
    } catch (err) {
        console.error("Cancel Error:", err.response?.data || err.message);
        res.status(500).json({error: err.response?.data || err.message});
    }
});

app.get("/prices", async (req, res) => {
    try {
        const response = await axios.get(`${API_BASE}/ticker/price`);
        res.json(response.data);
    } catch (err) {
        res.status(500).json({error: err.response?.data || err.message});
    }
});

app.post("/order", async (req, res) => {
    const {symbol, side, quantity} = req.body;
    const timestamp = Date.now();
    const queryString = `symbol=${symbol}&side=${side}&type=MARKET&quantity=${quantity}&timestamp=${timestamp}`;
    const signature = signQuery(queryString);

    try {
        const response = await axios({
            method: 'post',
            url: `${API_BASE}/order?${queryString}&signature=${signature}`,
            headers: {"X-MBX-APIKEY": API_KEY},
            data: null
        });
        res.json(response.data);
    } catch (err) {
        console.error(err.response?.data || err.message);
        res.status(500).json({error: err.response?.data || err.message});
    }
});

app.get("/account-info", async (req, res) => {
    const timestamp = Date.now();
    const queryString = `timestamp=${timestamp}`;
    const signature = signQuery(queryString);

    try {
        const response = await axios.get(`${API_BASE}/account?${queryString}&signature=${signature}`, {
            headers: {"X-MBX-APIKEY": API_KEY}
        });

        const accountInfo = {
            accountId: response.data.uid,
            makerCommission: response.data.makerCommission,
            takerCommission: response.data.takerCommission,
            buyerCommission: response.data.buyerCommission,
            sellerCommission: response.data.sellerCommission,
            canTrade: response.data.canTrade,
            canWithdraw: response.data.canWithdraw,
            canDeposit: response.data.canDeposit,
            updateTime: response.data.updateTime,
            balances: response.data.balances.filter(b => parseFloat(b.free) > 0)
        };

        res.json(accountInfo);

    } catch (err) {
        console.error("Error fetching account info:", err.response?.data || err.message);
        res.status(500).json({error: err.response?.data || err.message});
    }
});

const http = require("http");
const WebSocket = require("ws");

const server = http.createServer(app);

// Websocket Server
const wss = new WebSocket.Server({server});

console.log("WS Server ready");

wss.on("connection", (client, req) => {
    console.log("New client WS");

    const symbols = [
        "ETHBTC", "LTCBTC", "BNBBTC", "BTCUSDT", "ETHUSDT",
        "TRXBTC", "XRPBTC", "BNBUSDT", "LTCUSDT", "LTCBNB",
        "XRPUSDT", "XRPBNB", "TRXBNB", "TRXUSDT", "NEOBTC",
        "QTUMETH", "GASBTC", "BNBETH", "LRCBTC", "LRCETH"
    ];

    const streams = symbols
        .map(s => `${s.toLowerCase()}@trade`)
        .join('/');

    const binanceWS = new WebSocket(
        `wss://stream.binance.com:9443/stream?streams=${streams}`
    );

    binanceWS.onmessage = (msg) => {
        wss.clients.forEach(client => {
            if (client.readyState === 1) {
                client.send(msg.data)
            }
        })
    };

    client.on("close", () => {
        console.log("Client disconnected");
    });

    client.on("close", () => {
        console.log("Client close");
    });

    client.on("error", () => {
        console.log("Client error");
    });
});

// Start server HTTP + WS
server.listen(3001, () => {
    console.log("HTTP + WS running on 3001");
});


// Server chạy port 3001
app.listen(3001, () => console.log("Backend running on http://localhost:3001"));


