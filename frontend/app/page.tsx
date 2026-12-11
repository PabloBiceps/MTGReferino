"use client";

import { useState } from "react";

export default function HomePage() {
  const [response, setResponse] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handlePing() {
    setLoading(true);
    setResponse(null);
    try {
      const res = await fetch("/api/ping", { method: "POST" });
      const data = await res.json();
      setResponse(data.message ?? "pong");
    } catch (err) {
      setResponse("Error: could not reach backend");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6 flex flex-col items-center gap-4">
      <h1 className="text-3xl font-bold tracking-tight">Table Judge</h1>
      <p className="text-slate-400">
        MTG lifecounter + voice judge rulings &mdash; MVP scaffold.
      </p>

      <button
        onClick={handlePing}
        disabled={loading}
        className="mt-8 px-6 py-3 bg-blue-600 hover:bg-blue-500 rounded-lg font-semibold transition"
      >
        {loading ? "Pinging..." : "Ping Backend"}
      </button>

      {response && (
        <p className="mt-4 text-green-400 font-mono">{response}</p>
      )}
    </div>
  );
}
