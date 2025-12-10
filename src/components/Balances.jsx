import React from "react";

export default function Balances({balance}) {
    return (
        <div className="table-responsive mb-4">
            <table className="table table-striped table-bordered">
                <thead className="table-dark">
                <tr>
                    <th>Asset</th>
                    <th>Free</th>
                    <th>Locked</th>
                </tr>
                </thead>
                <tbody>
                {balance.map(b => (
                    <tr key={b.asset}>
                        <td>{b.asset}</td>
                        <td>{b.free}</td>
                        <td>{b.locked}</td>
                    </tr>
                ))}
                </tbody>
            </table>
        </div>
    );
}
