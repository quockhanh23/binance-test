import React, { useEffect, useState } from "react";
import { Card, Container, Table } from "react-bootstrap";

export default function BinanceWebSocket() {

    const symbols = [
        "ETHBTC","LTCBTC","BNBBTC","BTCUSDT","ETHUSDT",
        "TRXBTC","XRPBTC","BNBUSDT","LTCUSDT","LTCBNB",
        "XRPUSDT","XRPBNB","TRXBNB","TRXUSDT","NEOBTC",
        "QTUMETH","GASBTC","BNBETH","LRCBTC","LRCETH"
    ];

    const [prices, setPrices] = useState({});

    useEffect(() => {
        const ws = new WebSocket("ws://localhost:3001/ws/top20");

        ws.onmessage = (ev) => {
            const msg = JSON.parse(ev.data);

            // Binance multi-stream response shape:
            // { stream: "btcusdt@trade", data: {...} }
            if (msg?.data?.s && msg?.data?.p) {
                const symbol = msg.data.s.toUpperCase();
                setPrices(p => ({
                    ...p,
                    [symbol]: msg.data.p,
                }));
            }
        };

        return () => ws.close();
    }, []);

    return (
        <div className="bg-light min-vh-100 py-4">
            <Container style={{ maxWidth: 800 }}>

                <h2 className="text-center mb-4">Binance Realtime Top 20</h2>

                <Card className="p-4 mb-4 shadow-sm">
                    <h4 className="mb-3">Realtime Prices</h4>

                    <Table striped bordered hover size="sm">
                        <thead>
                        <tr>
                            <th>Symbol</th>
                            <th>Price</th>
                        </tr>
                        </thead>

                        <tbody>
                        {symbols.map(s => (
                            <tr key={s}>
                                <td>{s}</td>
                                <td>{prices[s] ?? "loading..."}</td>
                            </tr>
                        ))}
                        </tbody>
                    </Table>
                </Card>

            </Container>
        </div>
    );
}
