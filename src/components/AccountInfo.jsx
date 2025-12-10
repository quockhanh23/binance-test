import React from "react";
import Balances from "./Balances";

export default function AccountInfo({accountInfo, balance}) {
    return (
        <div>
            <div className="card mb-4 p-3">
                <p><strong>Account ID:</strong> {accountInfo.accountId}</p>
                <p><strong>Can Trade:</strong> {accountInfo.canTrade ? "Yes" : "No"}</p>
                <p><strong>Can Withdraw:</strong> {accountInfo.canWithdraw ? "Yes" : "No"}</p>
                <p><strong>Can Deposit:</strong> {accountInfo.canDeposit ? "Yes" : "No"}</p>
                <p><strong>Maker Commission:</strong> {accountInfo.makerCommission}</p>
                <p><strong>Taker Commission:</strong> {accountInfo.takerCommission}</p>
            </div>

            <h2 className="mb-3">Balances</h2>
            <Balances balance={balance}/>
        </div>
    );
}