"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";
import { apiFetch } from "@/lib/api";

const INDICATOR_LABELS: Record<string, string> = {
  identity_verified: "Identità verificata",
  data_sent: "Dati trasmessi",
  receipt_retained: "Ricevuta conservata",
  photos_deleted: "Foto documento cancellate",
};

const STATUS_COLORS: Record<string, string> = {
  compliant: "text-green-600",
  attention: "text-yellow-600",
  anomaly: "text-red-600",
};

const STATUS_ICONS: Record<string, string> = {
  compliant: "✅",
  attention: "⏳",
  anomaly: "❌",
};

export default function CompliancePage() {
  const [data, setData] = useState<any>(null);
  const [filter, setFilter] = useState<string | undefined>(undefined);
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
      apiFetch<any>(`/api/compliance${filter ? `?filter=${filter}` : ""}`)
        .then((res) => setData(res))
        .catch((e) => setError(e.message))
        .finally(() => setLoading(false));
    });
  }, [router, filter]);

  if (loading) return <p style={{ padding: 32 }}>Caricamento...</p>;
  if (error) return <p style={{ padding: 32, color: "red" }}>{error}</p>;
  if (!data) return null;

  return (
    <div style={{ padding: 32 }}>
      <h1>Stato di conformità</h1>

      <div style={{ display: "flex", gap: 32, margin: "24px 0" }}>
        <span>✅ Conformi: {data.summary.compliant}</span>
        <span>⏳ In attenzione: {data.summary.attention}</span>
        <span>❌ Anomalie: {data.summary.anomaly}</span>
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
        {["", "compliant", "attention", "anomaly"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f || undefined)}
            style={{
              padding: "6px 12px",
              borderRadius: 4,
              border: "1px solid #ccc",
              background: filter === (f || undefined) ? "#2563eb" : "white",
              color: filter === (f || undefined) ? "white" : "black",
            }}
          >
            {f || "Tutte"}
          </button>
        ))}
      </div>

      {data.items.map((item: any) => (
        <div key={item.booking_id} style={{ border: "1px solid #ddd", borderRadius: 8, padding: 16, marginBottom: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
            <div>
              <p style={{ fontWeight: "bold", margin: 0 }}>{item.guest_name}</p>
              <p style={{ fontSize: 12, color: "#666", margin: 0 }}>Arrivo: {item.check_in_date}</p>
            </div>
            <span>{STATUS_ICONS[item.status]} {item.status}</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            {Object.entries(item.indicators).map(([key, value]) => (
              <div key={key} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span>{value ? "✅" : "❌"}</span>
                <span>{INDICATOR_LABELS[key]}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
