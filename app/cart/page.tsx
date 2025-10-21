"use client";

import { useEffect, useState } from "react";

// --- Define TypeScript types ---
interface Product {
  id: string;
  name: string;
  price: number;
  imageUrl?: string;
}

interface CartItem {
  id: string;        // ID của cart item
  productId: string; // ID sản phẩm
  product: Product;
  quantity: number;
}

export default function CartPage() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Load cart từ API
  const loadCart = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/cart");
      if (!res.ok) throw new Error("Failed to load cart");
      const data: CartItem[] = await res.json();
      setCart(data);
    } catch (err) {
      console.error(err);
      alert("❌ Failed to load cart");
    } finally {
      setLoading(false);
    }
  };

  // Xóa item khỏi giỏ
  const removeItem = async (productId: string) => {
    try {
      const res = await fetch("/api/cart", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });
      if (!res.ok) throw new Error("Failed to remove item");
      await loadCart();
    } catch (err) {
      console.error(err);
      alert("❌ Failed to remove item");
    }
  };

  // Place order
  const placeOrder = async () => {
    try {
      const res = await fetch("/api/orders", { method: "POST" });
      const data = await res.json();
      if (res.ok) {
        alert("✅ Order placed successfully!");
        setCart([]);
      } else {
        alert("❌ " + (data.error || "Place order failed"));
      }
    } catch (err) {
      console.error(err);
      alert("❌ Place order failed");
    }
  };

  useEffect(() => {
    loadCart();
  }, []);

  if (loading) return <p className="p-10 text-center">Loading...</p>;

  const total = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">🛒 Your Cart</h1>
      {cart.length === 0 ? (
        <p>Your cart is empty.</p>
      ) : (
        <>
          <ul className="divide-y">
            {cart.map((item: CartItem) => (
              <li
                key={item.id}
                className="py-3 flex justify-between items-center"
              >
                <div>
                  <p className="font-semibold">{item.product.name}</p>
                  <p className="text-sm text-gray-600">
                    ${item.product.price} × {item.quantity}
                  </p>
                </div>
                <button
                  onClick={() => removeItem(item.productId)}
                  className="bg-red-500 text-white px-3 py-1 rounded"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>

          <div className="mt-6 flex justify-between items-center">
            <p className="font-bold text-lg">Total: ${total.toFixed(2)}</p>
            <button
              onClick={placeOrder}
              className="bg-blue-600 text-white px-5 py-2 rounded hover:bg-blue-700"
            >
              Place Order
            </button>
          </div>
        </>
      )}
    </div>
  );
}
