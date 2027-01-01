"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";
import { apiFetch } from "@/lib/api";

const ACTION_LABELS: Record<string, string> = {
  identity_confirmed: "Verifica identità confermata",
  alloggiati_exported: "Esportazione Alloggiati Web",
  alloggiati_marked_submitted: "Segnata come inviata",
  contract_generated: "Contratto generato",
  receipt_generated: "Ricevuta generata",
};

export default function AuditPage() {
  const [data, setData] = useState<any>(null);
  const [action, setAction] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getSession().then(({ data }: any) => {
      const session = data?.session;
      if (!session) {
        router.push("/login");
        return;
      }
      setLoading(true);
      const params = new URLSearchParams();
      if (action) params.set("action", action);
      params.set("limit", "100");
      apiFetch<any>(`/api/audit-logs?${params}`)
        .then((res) => setData(res))
        .catch((e) => setError(e.message))
        .finally(() => setLoading(false));
    });
  }, [router, action]);

  if (loading && !data) return <p style={{ padding: 32 }}>Caricamento...</p>;
  if (error) return <p style={{ padding: 32, color: "red" }}>{error}</p>;
  if (!data) return null;

  return (
    <div style={{ padding: 32 }}>
      <h1>Audit log</h1>

      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <select
          value={action}
          onChange={(e) => setAction(e.target.value)}
          style={{ padding: 8, borderRadius: 4, border: "1px solid #ccc" }}
        >
          <option value="">Tutte le azioni</option>
          {Object.entries(ACTION_LABELS).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
        <span style={{ alignSelf: "center", color: "#666" }}>
          {data.total} record
        </span>
      </div>

      <table style={{ borderCollapse: "collapse", width: "100%" }}>
        <thead>
          <tr style={{ borderBottom: "1px solid #ccc" }}>
            <th style={{ textAlign: "left", padding: 8 }}>Timestamp</th>
            <th style={{ textAlign: "left", padding: 8 }}>Ruolo</th>
            <th style={{ textAlign: "left", padding: 8 }}>Azione</th>
            <th style={{ textAlign: "left", padding: 8 }}>Prenotazione</th>
            <th style={{ textAlign: "left", padding: 8 }}>Esito</th>
          </tr>
        </thead>
        <tbody>
          {data.items.map((l: any) => (
            <tr key={l.id} style={{ borderBottom: "1px solid #eee" }}>
              <td style={{ padding: 8 }}>
                {new Date(l.timestamp).toLocaleString("it-IT")}
              </td>
              <td style={{ padding: 8 }}>{l.role || "—"}</td>
              <td style={{ padding: 8 }}>
                {ACTION_LABELS[l.action] || l.action}
              </td>
              <td style={{ padding: 8 }}>
                {l.booking_id ? l.booking_id.slice(0, 8) : "—"}
              </td>
              <td style={{ padding: 8 }}>
                <span style={{ color: l.result === "ok" ? "#16a34a" : "#dc2626" }}>
                  {l.result}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {data.items.length === 0 && (
        <p style={{ marginTop: 16, color: "#666" }}>Nessun log trovato.</p>
      )}
    </div>
  );
}
