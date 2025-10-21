import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "supersecret";

// 📦 GET: Xem lịch sử đơn hàng
export async function GET(req: Request) {
  try {
    const token = req.headers.get("cookie")?.match(/token=([^;]+)/)?.[1];
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const decoded = jwt.verify(token, JWT_SECRET) as { id: string };

    const orders = await prisma.order.findMany({
      where: { userId: decoded.id },
      include: { items: { include: { product: true } } },
    });

    return NextResponse.json(orders);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to get orders" }, { status: 500 });
  }
}

// 🧾 POST: Đặt hàng từ giỏ hàng
export async function POST(req: Request) {
  try {
    const token = req.headers.get("cookie")?.match(/token=([^;]+)/)?.[1];
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const decoded = jwt.verify(token, JWT_SECRET) as { id: string };

    const cartItems = await prisma.cartItem.findMany({
      where: { userId: decoded.id },
      include: { product: true },
    });

    if (cartItems.length === 0)
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });

    const totalAmount = cartItems.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );

    const order = await prisma.order.create({
      data: {
        userId: decoded.id,
        totalAmount,
        status: "unpaid",
        items: {
          create: cartItems.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.product.price,
          })),
        },
      },
      include: { items: true },
    });

    // Xóa giỏ hàng sau khi đặt
    await prisma.cartItem.deleteMany({ where: { userId: decoded.id } });

    return NextResponse.json(order);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to place order" }, { status: 500 });
  }
}
