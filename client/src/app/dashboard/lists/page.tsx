"use client";

import { useState, useEffect } from "react";
import { apiFetch } from "../../../../utils/api";

interface Item {
  firstName: string;
  phone: string;
  notes: string;
}

interface DistributedAgent {
  _id: string;
  name: string;
  items: Item[];
}

interface Toast {
  id: number;
  type: "success" | "error";
  message: string;
}

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [agents, setAgents] = useState<DistributedAgent[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = (type: "success" | "error", message: string) => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, type, message }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3000);
  };

  const fetchDistributedLists = async () => {
    try {
      const data = await apiFetch("/api/upload");
      const agentMap: Record<string, DistributedAgent> = {};

      data.filter((list: any) => list.agentId).forEach((list: any) => {
        const id = list.agentId._id;
        if (!agentMap[id]) agentMap[id] = { _id: id, name: list.agentId.name, items: [] };
        agentMap[id].items.push(...list.items);
      });

      setAgents(Object.values(agentMap));
    } catch (err: any) {
      addToast("error", err.message || "Failed to fetch distributed lists");
    }
  };

  useEffect(() => {
    fetchDistributedLists();
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0];
      const ext = selected.name.split(".").pop()?.toLowerCase();
      if (!["csv", "xlsx", "xls"].includes(ext || "")) {
        addToast("error", "Invalid file type. Only CSV, XLSX, XLS allowed.");
        setFile(null);
        return;
      }
      setFile(selected);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      addToast("error", "Please select a file to upload");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("file", file);

      await apiFetch("/api/upload", { method: "POST", body: formData });

      addToast("success", "File uploaded & distributed successfully!");
      setFile(null);
      fetchDistributedLists();
    } catch (err: any) {
      addToast("error", err.message || "Upload failed");
    }
  };

  return (
    <div className="p-6">
      {/* Toasts */}
      <div className="fixed top-4 right-4 flex flex-col gap-2 z-50">
        {toasts.map(t => (
          <div key={t.id} className={`px-4 py-2 rounded-lg font-medium ${t.type === "success" ? "bg-green-500 text-white" : "bg-red-500 text-white"}`}>
            {t.message}
          </div>
        ))}
      </div>

      <h1 className="text-2xl font-bold mb-4 text-gray-900">Upload & Distribute Lists</h1>

      <div className="mb-6 flex items-center space-x-4">
        <label className="w-full bg-white border border-gray-300 rounded p-2 cursor-pointer text-gray-900 hover:border-blue-500">
          {file ? file.name : "Choose file..."}
          <input type="file" onChange={handleFileChange} className="hidden" />
        </label>
        <button onClick={handleUpload} className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition">
          Upload & Distribute
        </button>
      </div>

      {/* Distributed Lists */}
      <div>
        <h2 className="text-xl font-semibold mb-3 text-gray-900">Distributed Items</h2>
        {agents.length === 0 ? (
          <p className="text-gray-700">No distributed lists yet.</p>
        ) : (
          <div className="space-y-4">
            {agents.map(agent => (
              <div key={agent._id} className="border rounded-lg p-4 bg-white shadow-sm hover:shadow-md transition-shadow duration-200">
                <div className="mb-3 flex justify-between items-center">
                  <p className="font-semibold text-gray-900 text-lg">{agent.name}</p>
                  <p className="text-gray-900 font-medium">{agent.items.length} item{agent.items.length !== 1 ? "s" : ""}</p>
                </div>

                <details className="mt-2">
                  <summary className="cursor-pointer text-blue-600 font-medium">View Assigned Items</summary>
                  <table className="w-full mt-2 border border-gray-300 rounded">
                    <thead>
                      <tr className="bg-gray-200">
                        <th className="p-2 text-left text-gray-900">First Name</th>
                        <th className="p-2 text-left text-gray-900">Phone</th>
                        <th className="p-2 text-left text-gray-900">Notes</th>
                      </tr>
                    </thead>
                    <tbody>
                      {agent.items.map((item, idx) => (
                        <tr key={idx} className="border-t border-gray-300">
                          <td className="p-2 text-gray-900">{item.firstName}</td>
                          <td className="p-2 text-gray-900">{item.phone}</td>
                          <td className="p-2 text-gray-900">{item.notes}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </details>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
