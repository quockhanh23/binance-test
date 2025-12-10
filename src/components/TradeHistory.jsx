import React from "react";

export default function TradeHistory({ tradeHistory }) {
    return (
        <div className="table-responsive mb-4">
            <table className="table table-striped table-bordered">
                <thead className="table-dark">
                <tr>
                    <th>Symbol</th>
                    <th>Side</th>
                    <th>Price</th>
                    <th>Qty</th>
                    <th>Time</th>
                </tr>
                </thead>
                <tbody>
                {tradeHistory.map((t) => (
                    <tr key={t.id}>
                        <td>{t.symbol}</td>
                        <td style={{ color: t.isBuyer ? "green" : "red", fontWeight: "bold" }}>
                            {t.isBuyer ? "BUY" : "SELL"}
                        </td>
                        <td>{t.price}</td>
                        <td>{t.qty}</td>
                        <td>{new Date(t.time).toLocaleString()}</td>
                    </tr>
                ))}
                </tbody>
            </table>
        </div>
    );
}
