"use client";

import { useState } from "react";

export default function PaymentPage() {
  const [orderId, setOrderId] = useState("");
  const [loading, setLoading] = useState(false);

  async function handlePayment() {
    setLoading(true);
    const res = await fetch("/api/payment", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId }),
    });
    const data = await res.json();
    setLoading(false);

    if (res.ok) {
      alert("💳 Payment success!");
      setOrderId("");
    } else {
      alert("❌ " + data.error);
    }
  }

  return (
    <div className="max-w-md mx-auto p-8">
      <h1 className="text-2xl font-bold mb-4">💳 Payment Page (Stripe Demo)</h1>
      <input
        type="text"
        placeholder="Enter Order ID"
        className="border p-2 w-full mb-4 rounded"
        value={orderId}
        onChange={(e) => setOrderId(e.target.value)}
      />
      <button
        disabled={loading}
        onClick={handlePayment}
        className="bg-green-600 text-white px-4 py-2 rounded w-full hover:bg-green-700"
      >
        {loading ? "Processing..." : "Pay Now"}
      </button>
    </div>
  );
}
