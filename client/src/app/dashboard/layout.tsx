"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();

  const handleLogout = () => {
    // Clear token/session
    localStorage.removeItem("token");
    // Show success toast
    toast.success("Logged out successfully");
    // Redirect to login
    router.push("/");
  };

  return (
    <div className="min-h-screen flex bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-lg p-6 flex flex-col justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900 mb-6">Admin Panel</h1>
          <nav className="space-y-3">
            <Link
              href="/dashboard"
              className="block text-gray-800 hover:text-blue-600 font-medium"
            >
              Dashboard Home
            </Link>
            <Link
              href="/dashboard/users"
              className="block text-gray-800 hover:text-blue-600 font-medium"
            >
              Agent Management
            </Link>
            <Link
              href="/dashboard/lists"
              className="block text-gray-800 hover:text-blue-600 font-medium"
            >
              List Upload
            </Link>
          </nav>
        </div>

        {/* Logout button */}
        <button
          onClick={handleLogout}
          className="mt-6 w-full bg-red-500 text-white py-2 px-4 rounded-lg hover:bg-red-600 transition"
        >
          Logout
        </button>
      </aside>

      {/* Main content */}
      <main className="flex-1 p-8">{children}</main>
    </div>
  );
}
