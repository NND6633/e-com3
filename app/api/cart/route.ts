import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "supersecret";

function getUserIdFromToken(req: Request) {
  const cookieHeader = req.headers.get("cookie") || "";
  const tokenMatch = cookieHeader.match(/token=([^;]+)/);
  const token = tokenMatch?.[1];
  if (!token) return null;
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { id: string };
    return decoded.id;
  } catch {
    return null;
  }
}

// 🛒 Lấy giỏ hàng
export async function GET(req: Request) {
  const userId = getUserIdFromToken(req);
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const cart = await prisma.cartItem.findMany({
    where: { userId },
    include: { product: true },
  });
  return NextResponse.json(cart);
}

// ➕ Thêm sản phẩm vào giỏ hàng
export async function POST(req: Request) {
  const userId = getUserIdFromToken(req);
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { productId, quantity } = await req.json();

  const existingItem = await prisma.cartItem.findUnique({
    where: { userId_productId: { userId, productId } },
  });

  if (existingItem) {
    const updated = await prisma.cartItem.update({
      where: { userId_productId: { userId, productId } },
      data: { quantity: existingItem.quantity + quantity },
    });
    return NextResponse.json(updated);
  } else {
    const newItem = await prisma.cartItem.create({
      data: { userId, productId, quantity },
    });
    return NextResponse.json(newItem);
  }
}

// ❌ Xoá sản phẩm khỏi giỏ
export async function DELETE(req: Request) {
  const userId = getUserIdFromToken(req);
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { productId } = await req.json();
  await prisma.cartItem.delete({
    where: { userId_productId: { userId, productId } },
  });
  return NextResponse.json({ message: "Removed from cart" });
}
