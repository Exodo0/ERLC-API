"use client";

import { useState } from "react";

export default function ServerStatus() {
  const [status, setStatus] = useState("Not loaded");
  const [loading, setLoading] = useState(false);

  async function refresh() {
    setLoading(true);
    try {
      const response = await fetch("/api/server", { cache: "no-store" });
      if (!response.ok) throw new Error("Unable to fetch server status");
      const server: { currentPlayers: number; maxPlayers: number } = await response.json();
      setStatus(`${server.currentPlayers}/${server.maxPlayers} players`);
    } catch {
      setStatus("Unable to fetch server status");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section>
      <p aria-live="polite">{status}</p>
      <button type="button" onClick={refresh} disabled={loading}>
        Refresh
      </button>
    </section>
  );
}
