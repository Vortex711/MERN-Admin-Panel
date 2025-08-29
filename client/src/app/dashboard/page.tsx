"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "../../../utils/api";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

export default function DashboardPage() {
  const [stats, setStats] = useState<{
    totalAgents: number;
    totalItems: number;
    agentDistribution: { agentName?: string; name?: string; itemCount: number }[];
  } | null>(null);

  useEffect(() => {
    async function fetchStats() {
      try {
        const data = await apiFetch("/api/dashboard/stats");
        setStats(data);
      } catch (err: any) {
        console.error("Failed to fetch dashboard stats:", err.message);
      }
    }
    fetchStats();
  }, []);

  if (!stats) {
    return <p className="text-gray-600">Loading dashboard data...</p>;
  }

  // normalize agentDistribution so everything has agentName
  const normalized = stats.agentDistribution.map((a) => ({
    agentName: a.agentName || a.name || "Unknown",
    itemCount: a.itemCount,
  }));

  // sort by itemCount descending and keep only top 5
  const topAgents = [...normalized]
    .sort((a, b) => b.itemCount - a.itemCount)
    .slice(0, 5);

  console.log("Top agents:", topAgents);

  return (
    <div className="bg-white p-6 rounded-xl shadow-md">
      <h1 className="text-3xl font-bold mb-6 text-gray-900">
        Welcome to the Dashboard 🎉
      </h1>

      {/* Summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-blue-100 p-6 rounded-xl shadow">
          <h2 className="text-lg font-semibold text-gray-700">Total Agents</h2>
          <p className="text-2xl font-bold text-blue-700">{stats.totalAgents}</p>
        </div>
        <div className="bg-green-100 p-6 rounded-xl shadow">
          <h2 className="text-lg font-semibold text-gray-700">Total Items</h2>
          <p className="text-2xl font-bold text-green-700">{stats.totalItems}</p>
        </div>
        <div className="bg-purple-100 p-6 rounded-xl shadow">
          <h2 className="text-lg font-semibold text-gray-700">Avg Items per Agent</h2>
          <p className="text-2xl font-bold text-purple-700">
            {stats.totalAgents > 0
              ? Math.round(stats.totalItems / stats.totalAgents)
              : 0}
          </p>
        </div>
      </div>

      {/* Chart Section */}
      <div className="bg-gray-50 p-6 rounded-xl shadow">
        <h2 className="text-xl font-semibold mb-4 text-gray-800">
          Top 5 Agents by Distribution
        </h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={topAgents}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="agentName" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="itemCount" fill="#3b82f6" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
