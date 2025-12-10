import React, {useEffect, useRef, useState} from "react";
import axios from "axios";
import TradeHistory from "./components/TradeHistory";
import AccountInfo from "./components/AccountInfo";

const ClockIcon = () => <span style={{marginRight: "5px"}}>⏰</span>;

function App() {
    const [prices, setPrices] = useState([]);
    const [balance, setBalance] = useState([]);
    const [accountInfo, setAccountInfo] = useState({});
    const [symbol, setSymbol] = useState("BTCUSDT");
    const [quantity, setQuantity] = useState(1);
    const [activeTab, setActiveTab] = useState("prices");
    const [tradeHistory, setTradeHistory] = useState([]);
    const [openOrders, setOpenOrders] = useState([]);
    const [selectedOrderId, setSelectedOrderId] = useState("");
    const prevPricesRef = useRef({});
    const [time, setTime] = useState(new Date());
    const [modal, setModal] = useState({show: false, message: ""});

    const showModal = (msg) => {
        setModal({show: true, message: msg});
    };

    const closeModal = () => {
        setModal({show: false, message: ""});
    };

    // ---------- Timer ----------
    useEffect(() => {
        const timer = setInterval(() => setTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    // ---------- Fetch prices ----------
    useEffect(() => {
        const fetchPricesRealtime = async () => {
            try {
                const res = await axios.get("http://localhost:3001/prices");
                const top20 = res.data.slice(0, 20);
                setPrices(top20);
            } catch (err) {
                console.error(err);
            }
        };
        fetchPricesRealtime();
        const interval = setInterval(fetchPricesRealtime, 2000);
        return () => clearInterval(interval);
    }, []);

    // ---------- Fetch account info ----------
    const fetchAccountInfo = async () => {
        try {
            const res = await axios.get("http://localhost:3001/account-info");
            setBalance(res.data.balances);
            setAccountInfo(res.data);
        } catch (err) {
            console.error(err);
        }
    };
    useEffect(() => {
        fetchAccountInfo();
    }, []);

    // ---------- Fetch open orders ----------
    const fetchOpenOrders = async (symbol) => {
        try {
            const res = await axios.get(`http://localhost:3001/open-orders?symbol=${symbol}`);
            setOpenOrders(res.data);
            if (res.data.length > 0) setSelectedOrderId(res.data[0].orderId);
            else setSelectedOrderId("");
        } catch (err) {
            console.error("Fetch open orders error:", err.response?.data || err.message);
        }
    };

    useEffect(() => {
        if (activeTab === "prices") fetchOpenOrders(symbol);
    }, [activeTab, symbol]);

    // ---------- Fetch trade history ----------
    const fetchTradeHistory = async () => {
        try {
            const resSymbols = await axios.get("http://localhost:3001/prices");
            const top20 = resSymbols.data.slice(0, 20);
            const top20Symbols = top20.map(p => p.symbol);

            const promises = top20Symbols.map(symbol =>
                axios.get(`http://localhost:3001/trade-history?symbol=${symbol}`)
                    .then(res => res.data)
                    .catch(err => {
                        console.error(`Fetch trade history error for ${symbol}:`, err.response?.data || err.message);
                        return [];
                    })
            );

            // Chạy tất cả đồng thời
            const allHistories = await Promise.all(promises);

            // Gộp tất cả dữ liệu lại
            const mergedHistory = allHistories.flat();
            mergedHistory.sort((a, b) => b.time - a.time);

            setTradeHistory(mergedHistory);
        } catch (err) {
            console.error("Fetch trade history error:", err.response?.data || err.message);
        }
    };

    useEffect(() => {
        if (activeTab === "trade-history") fetchTradeHistory(symbol);
    }, [activeTab, symbol]);

    // ---------- Place order ----------
    const placeOrder = async (side) => {
        try {
            const res = await axios.post("http://localhost:3001/order", {symbol, side, quantity});
            showModal(`Order Success:\n${JSON.stringify(res.data, null, 2)}`);
            fetchAccountInfo();
            fetchOpenOrders(symbol);
            if (activeTab === "trade-history") fetchTradeHistory(symbol);
        } catch (err) {
            console.error(err.response?.data || err.message);
            showModal("Order Failed:\n" + (err.response?.data?.msg || err.message));
        }
    };

    // ---------- Cancel order ----------
    const cancelOrder = async () => {
        if (!selectedOrderId) {
            showModal("Chưa chọn orderId để hủy");
            return;
        }
        try {
            const res = await axios.post("http://localhost:3001/cancel-order", {symbol, orderId: selectedOrderId});
            showModal(`Cancel Success:\n${JSON.stringify(res.data, null, 2)}`);
            fetchAccountInfo();
            fetchOpenOrders(symbol);
        } catch (err) {
            console.error(err.response?.data || err.message);
            showModal("Cancel Failed:\n" + (err.response?.data?.msg || err.message));
        }
    };

    // ---------- Price color + blink ----------
    const getPriceColor = (symbol, price) => {
        const prevPrice = prevPricesRef.current[symbol];
        let color = prevPrice === undefined ? "inherit"
            : prevPrice < price ? "green"
                : prevPrice > price ? "red"
                    : prevPricesRef.current[symbol + "_color"] || "inherit";
        prevPricesRef.current[symbol + "_color"] = color;
        prevPricesRef.current[symbol] = price;
        return color;
    };

    const getPriceStyle = (symbol, price) => {
        const color = getPriceColor(symbol, price);
        return {color, animation: color !== "inherit" ? "blink 1s infinite" : "none"};
    };

    return (
        <div className="d-flex flex-column min-vh-100">
            {/* Header */}
            <header className="bg-dark text-white p-3 mb-4">
                <h1 className="text-center flex-grow-1">Binance Testnet Dashboard</h1>
                <h4 className="text-center mt-2"><ClockIcon/>{time.toLocaleString()}</h4>
            </header>

            {/* Navbar Tabs */}
            <nav className="navbar navbar-expand-lg navbar-light bg-light mb-4 sticky-top">
                <div className="container">
                    <ul className="navbar-nav me-auto mb-2 mb-lg-0">
                        <li className="nav-item">
                            <button className={`btn nav-link ${activeTab === "prices" ? "active" : ""}`}
                                    onClick={() => setActiveTab("prices")}>Realtime Prices
                            </button>
                        </li>
                        <li className="nav-item">
                            <button className={`btn nav-link ${activeTab === "account" ? "active" : ""}`}
                                    onClick={() => setActiveTab("account")}>Account Info
                            </button>
                        </li>
                        <li className="nav-item">
                            <button className={`btn nav-link ${activeTab === "trade-history" ? "active" : ""}`}
                                    onClick={() => setActiveTab("trade-history")}>Trade History
                            </button>
                        </li>
                    </ul>
                </div>
            </nav>
            <main className="container flex-grow-1">
                {/* Account Info */}
                {activeTab === "account" && (
                    <section>
                        <h2 className="mb-3">Account Info</h2>
                        <AccountInfo accountInfo={accountInfo} balance={balance}/>
                    </section>
                )}

                {/* Realtime Prices */}
                {activeTab === "prices" && (
                    <section>
                        <h2 className="mb-3">Realtime Prices (Top 20 Coins)</h2>
                        <div className="table-responsive mb-4">
                            <table className="table table-striped table-bordered">
                                <thead className="table-dark">
                                <tr>
                                    <th>Symbol</th>
                                    <th>Price</th>
                                </tr>
                                </thead>
                                <tbody>
                                {prices.map(p => (
                                    <tr key={p.symbol}>
                                        <td>{p.symbol}</td>
                                        <td style={getPriceStyle(p.symbol, parseFloat(p.price))}>
                                            {p.price} {prevPricesRef.current[p.symbol + "_color"] === "green" ? "↑"
                                            : prevPricesRef.current[p.symbol + "_color"] === "red" ? "↓" : ""}
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>
                    </section>
                )}

                {/* Trade History */}
                {activeTab === "trade-history" && (
                    <section>
                        <h2 className="mb-3">Trade History ({symbol})</h2>
                        <TradeHistory tradeHistory={tradeHistory}/>
                    </section>
                )}

                {/* Place / Cancel Order */}
                {activeTab === "prices" && (
                    <>
                        <h3 className="mb-3">Place Market Order</h3>
                        <div className="card p-3 mb-4">
                            <div className="mb-2">
                                <label className="form-label">Symbol:</label>
                                <select className="form-select"
                                        value={symbol}
                                        onChange={(e) => setSymbol(e.target.value)}>
                                    {prices.map(p => (
                                        <option key={p.symbol} value={p.symbol}>
                                            {p.symbol} — {p.price}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="mb-2">
                                <label className="form-label">Quantity:</label>
                                <input type="number" step="0.0001" className="form-control" value={quantity}
                                       onChange={(e) => setQuantity(e.target.value)}/>
                            </div>
                            <div className="d-flex gap-2">
                                <button className="btn btn-success" onClick={() => placeOrder("BUY")}>BUY</button>
                                <button className="btn btn-danger" onClick={() => placeOrder("SELL")}>SELL</button>
                            </div>
                        </div>

                        <h3 className="mb-3">Cancel Order</h3>
                        <div className="card p-3 mb-4">
                            <div className="mb-2">
                                <label className="form-label">Select Order:</label>
                                <select className="form-select" value={selectedOrderId}
                                        onChange={(e) => setSelectedOrderId(e.target.value)}>
                                    {openOrders.length === 0 && <option value="">No open orders</option>}
                                    {openOrders.map(o => (
                                        <option key={o.orderId} value={o.orderId}>
                                            {o.symbol} - {o.side} - {o.origQty} @ {o.price || "Market"} (ID: {o.orderId})
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="d-flex gap-2">
                                <button
                                    className="btn btn-warning"
                                    onClick={cancelOrder}
                                    disabled={!selectedOrderId}>
                                    Cancel Order
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </main>

            <footer className="bg-dark text-white text-center p-3 mt-auto">
                Binance Testnet Dashboard © 2025
            </footer>

            {/* ---------- Global Notification Modal ---------- */}
            <div className={`modal fade ${modal.show ? "show d-block" : "d-none"}`} tabIndex="-1">
                <div className="modal-dialog">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h5 className="modal-title">Notification</h5>
                            <button type="button" className="btn-close" onClick={closeModal}></button>
                        </div>
                        <div className="modal-body">
                            <pre style={{whiteSpace: "pre-wrap"}}>{modal.message}</pre>
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-secondary" onClick={closeModal}>Close</button>
                        </div>
                    </div>
                </div>
            </div>

        </div>
    );
}

export default App;
