"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "../../../../utils/api";

interface User {
  _id: string;
  name: string;
  email: string;
  mobile: string;
}

interface Toast {
  id: number;
  type: "success" | "error";
  message: string;
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    countryCode: "+1",
    mobile: "",
    password: "",
  });
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [modalMessage, setModalMessage] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const data = await apiFetch("/api/agents");
      setUsers(data);
    } catch (err: any) {
      addToast("error", err.message);
    }
  };

  const addToast = (type: "success" | "error", message: string) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  const handleDelete = async (id: string) => {
    try {
      await apiFetch(`/api/agents/${id}`, { method: "DELETE" });
      setUsers(users.filter((u) => u._id !== id));
      addToast("success", "User deleted successfully");
    } catch (err: any) {
      addToast("error", err.message);
    }
  };

  const validateForm = () => {
    if (!newUser.name.trim()) return "Name is required";
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newUser.email)) return "Invalid email address";
    if (!/^[0-9]{6,15}$/.test(newUser.mobile))
      return "Mobile number must be between 6–15 digits";
    if (newUser.password.length < 6)
      return "Password must be at least 6 characters";
    return null;
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalMessage(null); // reset before submit

    const validationError = validateForm();
    if (validationError) {
      setModalMessage({ type: "error", message: validationError });
      return;
    }

    try {
      const payload = {
        ...newUser,
        mobile: `${newUser.countryCode}${newUser.mobile}`,
      };

      const created = await apiFetch("/api/agents", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      setUsers([...users, created.agent]);
      setShowModal(false);
      setNewUser({
        name: "",
        email: "",
        countryCode: "+1",
        mobile: "",
        password: "",
      });
      addToast("success", "User added successfully"); // keep success in global toast
    } catch (err: any) {
      setModalMessage({
        type: "error",
        message: err.message || "Failed to add agent",
      });
    }
  };

  return (
    <div className="p-6 relative">
      {/* Global Toast Notifications */}
      <div className="fixed top-4 right-4 flex flex-col gap-2 z-50">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`px-4 py-2 rounded-lg shadow-md font-medium ${
              t.type === "success"
                ? "bg-green-500 text-white"
                : "bg-red-500 text-white"
            }`}
          >
            {t.message}
          </div>
        ))}
      </div>

      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Agent Management</h1>
        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-xl font-medium shadow transition"
        >
          + Add Agent
        </button>
      </div>

      {/* Users Table */}
      <div className="overflow-x-auto bg-white rounded-xl shadow-md border border-gray-200">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-blue-600 text-white text-left">
              <th className="p-3 font-semibold">Name</th>
              <th className="p-3 font-semibold">Email</th>
              <th className="p-3 font-semibold">Mobile</th>
              <th className="p-3 font-semibold text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user, idx) => (
              <tr
                key={user._id}
                className={`${
                  idx % 2 === 0 ? "bg-gray-50" : "bg-white"
                } hover:bg-gray-100 transition`}
              >
                <td className="p-3 text-gray-900">{user.name}</td>
                <td className="p-3 text-gray-800">{user.email}</td>
                <td className="p-3 text-gray-800">{user.mobile}</td>
                <td className="p-3 text-center">
                  <button
                    onClick={() => handleDelete(user._id)}
                    className="bg-red-500 hover:bg-red-600 text-white px-4 py-1.5 rounded-lg font-medium transition"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-500 bg-opacity-20 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4 text-gray-900">
              Add New Agent
            </h2>

            {/* Inline Toast inside modal */}
            {modalMessage && (
              <div
                className={`mb-4 px-4 py-2 rounded-lg font-medium ${
                  modalMessage.type === "success"
                    ? "bg-green-100 text-green-800"
                    : "bg-red-100 text-red-800"
                }`}
              >
                {modalMessage.message}
              </div>
            )}

            <form onSubmit={handleAddUser} className="space-y-4">
              <input
                type="text"
                placeholder="Full Name"
                value={newUser.name}
                onChange={(e) =>
                  setNewUser({ ...newUser, name: e.target.value })
                }
                className="w-full border border-gray-300 px-3 py-2 rounded-lg focus:ring-2 focus:ring-blue-500 text-gray-900"
                required
              />
              <input
                type="email"
                placeholder="Email Address"
                value={newUser.email}
                onChange={(e) =>
                  setNewUser({ ...newUser, email: e.target.value })
                }
                className="w-full border border-gray-300 px-3 py-2 rounded-lg focus:ring-2 focus:ring-blue-500 text-gray-900"
                required
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="+1"
                  value={newUser.countryCode}
                  onChange={(e) =>
                    setNewUser({ ...newUser, countryCode: e.target.value })
                  }
                  className="w-24 border border-gray-300 px-3 py-2 rounded-lg focus:ring-2 focus:ring-blue-500 text-gray-900"
                  required
                />
                <input
                  type="text"
                  placeholder="Phone Number"
                  value={newUser.mobile}
                  onChange={(e) =>
                    setNewUser({ ...newUser, mobile: e.target.value })
                  }
                  className="flex-1 border border-gray-300 px-3 py-2 rounded-lg focus:ring-2 focus:ring-blue-500 text-gray-900"
                  required
                />
              </div>
              <input
                type="password"
                placeholder="Password"
                value={newUser.password}
                onChange={(e) =>
                  setNewUser({ ...newUser, password: e.target.value })
                }
                className="w-full border border-gray-300 px-3 py-2 rounded-lg focus:ring-2 focus:ring-blue-500 text-gray-900"
                required
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-lg bg-gray-300 hover:bg-gray-400 font-medium transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium shadow transition"
                >
                  Add Agent
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
