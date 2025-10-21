"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ProductActionsClient({ productId }: { productId: string }) {
  const router = useRouter();
  const [loadingCart, setLoadingCart] = useState(false);
  const [loadingCheckout, setLoadingCheckout] = useState(false);
  const [quantity, setQuantity] = useState(1); // default 1

  // Handle input change
  const handleQuantityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);
    if (isNaN(value) || value < 1) return;
    setQuantity(value);
  };

  // Thêm sản phẩm vào giỏ hàng
  const handleAddToCart = async () => {
    setLoadingCart(true);
    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity }),
      });
      if (!res.ok) throw new Error("Failed to add to cart");
      alert(`Added ${quantity} item(s) to cart!`);
    } catch (err) {
      console.error(err);
      alert("Error adding to cart");
    }
    setLoadingCart(false);
  };

  // Checkout: thêm vào giỏ hàng trước, rồi tạo order
  const handleCheckout = async () => {
    setLoadingCheckout(true);
    try {
      // 1️⃣ Thêm vào giỏ hàng
      const cartRes = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity }),
      });
      if (!cartRes.ok) throw new Error("Failed to add to cart");

      // 2️⃣ Tạo order từ giỏ hàng
      const orderRes = await fetch("/api/orders", { method: "POST" });
      const data = await orderRes.json();
      if (!orderRes.ok) throw new Error(data.error || "Checkout failed");

      // 3️⃣ Redirect sang trang order vừa tạo
      router.push("/orders"); 
    } catch (err) {
      console.error(err);
      alert("Error during checkout. Check console for details.");
    }
    setLoadingCheckout(false);
  };

  return (
    <div className="flex flex-col gap-4 mt-4">
      {/* Chọn số lượng */}
      <div className="flex items-center gap-2">
        <label htmlFor="quantity" className="font-medium">Quantity:</label>
        <input
          id="quantity"
          type="number"
          min={1}
          value={quantity}
          onChange={handleQuantityChange}
          className="border px-2 py-1 rounded w-20"
        />
      </div>

      <div className="flex gap-4">
        <button
          onClick={handleAddToCart}
          disabled={loadingCart}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
        >
          {loadingCart ? "Adding..." : "Add to Cart"}
        </button>

        <button
          onClick={handleCheckout}
          disabled={loadingCheckout}
          className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:opacity-50"
        >
          {loadingCheckout ? "Processing..." : "Checkout"}
        </button>
      </div>
    </div>
  );
}
