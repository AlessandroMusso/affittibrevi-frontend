"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";

const API_URL = "https://affittibrevi-backend-production.up.railway.app";

export default function DashboardPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        router.push("/login");
        return;
      }
      fetch(`${API_URL}/api/dashboard/alloggiati-status`)
        .then((res) => res.json())
        .then((d) => setData(d))
        .catch((e) => setError(e.message))
        .finally(() => setLoading(false));
    });
  }, [router]);

  if (loading) return <p style={{ padding: 32 }}>Caricamento...</p>;
  if (error) return <p style={{ padding: 32, color: "red" }}>{error}</p>;
  if (!data) return null;

  return (
    <div style={{ padding: 32 }}>
      <h1>Dashboard Alloggiati Web</h1>

      <div style={{ display: "flex", gap: 32, margin: "24px 0" }}>
        <div style={{ padding: 16, border: "1px solid #16a34a", borderRadius: 8 }}>
          <p style={{ color: "#16a34a", fontSize: 24, fontWeight: "bold", margin: 0 }}>
            {data.summary.submitted}
          </p>
          <p style={{ margin: 0 }}>Inviate</p>
        </div>
        <div style={{ padding: 16, border: "1px solid #f59e0b", borderRadius: 8 }}>
          <p style={{ color: "#f59e0b", fontSize: 24, fontWeight: "bold", margin: 0 }}>
            {data.summary.pending}
          </p>
          <p style={{ margin: 0 }}>In attesa</p>
        </div>
        <div style={{ padding: 16, border: "1px solid #dc2626", borderRadius: 8 }}>
          <p style={{ color: "#dc2626", fontSize: 24, fontWeight: "bold", margin: 0 }}>
            {data.summary.failed}
          </p>
          <p style={{ margin: 0 }}>Fallite</p>
        </div>
      </div>

      <p style={{ color: "#666" }}>{data.total} prenotazioni totali</p>

      <table style={{ borderCollapse: "collapse", width: "100%", marginTop: 16 }}>
        <thead>
          <tr style={{ borderBottom: "1px solid #ccc" }}>
            <th style={{ textAlign: "left", padding: 8 }}>Ospite</th>
            <th style={{ textAlign: "left", padding: 8 }}>Arrivo</th>
            <th style={{ textAlign: "left", padding: 8 }}>Stato</th>
            <th style={{ textAlign: "left", padding: 8 }}>Note</th>
          </tr>
        </thead>
        <tbody>
          {data.items.map((item: any) => (
            <tr key={item.booking_id} style={{ borderBottom: "1px solid #eee", background: item.is_urgent ? "#fef3c7" : "transparent" }}>
              <td style={{ padding: 8 }}>{item.guest_name}</td>
              <td style={{ padding: 8 }}>
                {item.check_in_date}
                {item.is_urgent && <span style={{ marginLeft: 8, background: "#dc2626", color: "white", padding: "2px 6px", borderRadius: 4, fontSize: 12 }}>Urgente</span>}
              </td>
              <td style={{ padding: 8 }}>{item.status}</td>
              <td style={{ padding: 8 }}>{item.failure_message || ""}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {data.items.length === 0 && (
        <p style={{ color: "#666" }}>Nessuna prenotazione trovata.</p>
      )}
    </div>
  );
}
