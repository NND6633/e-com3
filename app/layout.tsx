import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import "./globals.css";

export const metadata: Metadata = {
  title: "🛍️ Clothing Store",
  description: "A simple e-commerce app built with Next.js + Prisma",
};

async function getUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  if (!token) return null;

  try {
    return jwt.verify(token, process.env.JWT_SECRET || "supersecret") as { id: string; email: string };
  } catch {
    return null;
  }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getUser();

  return (
    <html lang="en">
      <body className="bg-gray-50 text-gray-900 min-h-screen flex flex-col">
        {/* Header */}
        <nav className="flex justify-between items-center px-8 py-4 bg-white shadow-md">
          {/* Logo */}
          <div className="flex items-center gap-8">
            <Link href="/" className="text-2xl font-semibold text-blue-700 hover:opacity-80">
              🛍️ Clothing Store
            </Link>

            {/* Menu chỉ hiện khi đăng nhập */}
            {user && (
              <div className="flex items-center gap-6 text-sm">
                <Link href="/p-item" className="text-blue-600 hover:text-blue-800">Edit</Link>
                <Link href="/cart" className="text-blue-600 hover:text-blue-800">Cart</Link>
                <Link href="/orders" className="text-blue-600 hover:text-blue-800">Orders</Link>
              </div>
            )}
          </div>

          {/* Phần bên phải */}
          <div className="flex items-center gap-4">
            {user ? (
              <>
                <span className="text-sm text-gray-600">
                  👋 Hi, <span className="font-medium">{user.email}</span>
                </span>

                <Link
                  href="/add-product"
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
                >
                  + Add Product
                </Link>

                <form action="/api/auth/logout" method="POST">
                  <button
                    type="submit"
                    className="px-4 py-2 border border-gray-400 rounded-md hover:bg-gray-100 transition"
                  >
                    Logout
                  </button>
                </form>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-4 py-2 border border-gray-400 rounded-md hover:bg-gray-100 transition"
                >
                  Login
                </Link>

                <Link
                  href="/register"
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </nav>

        {/* Main content */}
        <main className="flex-1 max-w-6xl mx-auto p-8 w-full">{children}</main>

        {/* Footer */}
        <footer className="bg-white border-t mt-auto py-4 text-center text-sm text-gray-500">
          © {new Date().getFullYear()} Clothing Store
        </footer>
      </body>
    </html>
  );
}
