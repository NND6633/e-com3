import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "supersecret";

// 💳 POST: Demo thanh toán đơn hàng (không dùng Stripe)
export async function POST(req: Request) {
  try {
    const token = req.headers.get("cookie")?.match(/token=([^;]+)/)?.[1];
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const decoded = jwt.verify(token, JWT_SECRET) as { id: string };
    const { orderId } = await req.json();

    // Lấy order từ DB
    const order = await prisma.order.findUnique({ where: { id: orderId } });

    if (!order || order.userId !== decoded.id)
      return NextResponse.json({ error: "Order not found" }, { status: 404 });

    if (order.status === "paid")
      return NextResponse.json({ error: "Order already paid" }, { status: 400 });

    // Cập nhật trạng thái ngay
    await prisma.order.update({
      where: { id: orderId },
      data: { status: "paid" },
    });

    return NextResponse.json({ message: "Payment successful (demo)" });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Payment failed" }, { status: 500 });
  }
}
