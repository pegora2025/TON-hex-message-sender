import React, { useState } from "react";
import {
  TonConnectUIProvider,
  TonConnectButton,
  useTonConnectUI,
} from "@tonconnect/ui-react";
import { beginCell, toNano } from "@ton/core";
import { Buffer } from "buffer";

const manifestUrl =
  "https://raw.githubusercontent.com/ton-community/tutorials/main/03-client/test-jest/public/tonconnect-manifest.json";

function SenderApp() {
  const [tonConnectUI] = useTonConnectUI();
  const [toAddress, setToAddress] = useState("");
  const [amount, setAmount] = useState("0.01");
  const [payload, setPayload] = useState("");
  const [type, setType] = useState("hex");

  const sendTransaction = async () => {
    try {
      if (!toAddress) return alert("Please enter a destination address.");

      let cell;
      if (type === "hex") {
        cell = beginCell().storeBuffer(Buffer.from(payload, "hex")).endCell();
      } else if (type === "base64") {
        cell = beginCell()
          .storeBuffer(Buffer.from(payload, "base64"))
          .endCell();
      } else {
        cell = beginCell().storeStringTail(payload).endCell();
      }

      const tx = {
        validUntil: Math.floor(Date.now() / 1000) + 360,
        messages: [
          {
            address: toAddress,
            amount: toNano(amount).toString(),
            payload: cell.toBoc().toString("base64"),
          },
        ],
      };

      await tonConnectUI.sendTransaction(tx);
      alert("Transaction sent! Please confirm in your wallet.");
    } catch (e) {
      console.error(e);
      alert("Error: " + e.message);
    }
  };

  return (
    <div
      style={{
        padding: "40px",
        fontFamily: "Arial, sans-serif",
        maxWidth: "500px",
        margin: "auto",
      }}
    >
      <h2 style={{ color: "#0088cc", textAlign: "center" }}>
        TON Payload Sender
      </h2>
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          marginBottom: "30px",
        }}
      >
        <TonConnectButton />
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
        <label>
          <strong>Destination Address:</strong>
          <input
            style={inputStyle}
            placeholder="Enter TON Wallet Address"
            onChange={(e) => setToAddress(e.target.value)}
          />
        </label>

        <label>
          <strong>Amount (TON):</strong>
          <input
            style={inputStyle}
            type="number"
            value={amount}
            step="0.01"
            onChange={(e) => setAmount(e.target.value)}
          />
        </label>

        <label>
          <strong>Encoding Type:</strong>
          <select style={inputStyle} onChange={(e) => setType(e.target.value)}>
            <option value="hex">Hexadecimal</option>
            <option value="base64">Base64</option>
            <option value="text">UTF-8 Text</option>
          </select>
        </label>

        <label>
          <strong>Payload Data:</strong>
          <textarea
            style={{ ...inputStyle, height: "100px" }}
            placeholder="Insert your Hex/Base64/Binary content..."
            onChange={(e) => setPayload(e.target.value)}
          />
        </label>

        <button onClick={sendTransaction} style={buttonStyle}>
          Send Transaction
        </button>
      </div>
    </div>
  );
}

const inputStyle = {
  width: "100%",
  padding: "10px",
  marginTop: "5px",
  borderRadius: "8px",
  border: "1px solid #ccc",
  boxSizing: "border-box",
};
const buttonStyle = {
  padding: "15px",
  backgroundColor: "#0088cc",
  color: "white",
  border: "none",
  borderRadius: "8px",
  cursor: "pointer",
  fontSize: "16px",
  fontWeight: "bold",
};

export default function App() {
  return (
    <TonConnectUIProvider manifestUrl={manifestUrl}>
      <SenderApp />
    </TonConnectUIProvider>
  );
}
