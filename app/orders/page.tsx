"use client";

import { useEffect, useState } from "react";

// --- TypeScript types ---
interface Product {
  id: string;
  name: string;
  price: number;
}

interface OrderItem {
  id: string;
  product: Product;
  quantity: number;
  price: number; // giá sản phẩm tại thời điểm order
}

type OrderStatus = "unpaid" | "paid";

interface Order {
  id: string;
  status: OrderStatus;
  totalAmount: number;
  createdAt: string;
  items: OrderItem[];
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [payingOrderId, setPayingOrderId] = useState<string | null>(null);

  // Load orders từ API
  const loadOrders = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/orders");
      if (!res.ok) throw new Error("Failed to load orders");
      const data: Order[] = await res.json();
      setOrders(data);
    } catch (err) {
      console.error(err);
      alert("❌ Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handlePayNow = async (orderId: string) => {
    setPayingOrderId(orderId);
    try {
      // Demo payment: chỉ mock trả về thành công
      // Nếu bạn có API thật thì dùng fetch("/api/payment", ...)
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Cập nhật trạng thái local
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: "paid" } : o))
      );
      alert("💳 Payment successful!");
    } catch (err) {
      console.error(err);
      alert("❌ Payment failed");
    }
    setPayingOrderId(null);
  };

  if (loading) return <p className="p-10 text-center">Loading...</p>;

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">📦 Order History (Demo Payment)</h1>

      {orders.length === 0 ? (
        <p>You haven’t placed any orders yet.</p>
      ) : (
        <ul className="space-y-5">
          {orders.map((order) => (
            <li
              key={order.id}
              className="border rounded-lg p-4 shadow-sm hover:shadow-md transition"
            >
              <p>
                Status:{" "}
                <b>{order.status === "paid" ? "Paid" : order.status}</b>
              </p>
              <p>Total: ${order.totalAmount.toFixed(2)}</p>
              <p>Date: {new Date(order.createdAt).toLocaleString()}</p>

              <h3 className="mt-2 font-medium">Items:</h3>
              <ul className="list-disc pl-5 text-sm">
                {order.items.map((item) => (
                  <li key={item.id}>
                    {item.product.name} × {item.quantity} (${item.price})
                  </li>
                ))}
              </ul>

              {order.status === "unpaid" ? (
                <button
                  onClick={() => handlePayNow(order.id)}
                  disabled={payingOrderId === order.id}
                  className="mt-3 bg-green-600 text-white px-4 py-2 rounded disabled:opacity-50"
                >
                  {payingOrderId === order.id ? "Processing..." : "Pay Now"}
                </button>
              ) : (
                <button
                  disabled
                  className="mt-3 bg-gray-400 text-white px-4 py-2 rounded cursor-not-allowed"
                >
                  Paid
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
