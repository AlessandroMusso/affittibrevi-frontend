"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";
import { apiFetch } from "@/lib/api";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://affittibrevi-backend-production.up.railway.app";

export default function BookingsPage() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const load = () => {
    setLoading(true);
    apiFetch<any[]>("/api/bookings")
      .then((data) => setBookings(data))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getSession().then(({ data }: any) => {
      const session = data?.session;
      if (!session) {
        router.push("/login");
        return;
      }
      load();
    });
  }, [router]);

  const handleHostConfirm = async (bookingId: string, guestId: string) => {
    try {
      await apiFetch(`/api/bookings/${bookingId}/identity/host-confirm`, {
        method: "POST",
        body: JSON.stringify({
          guest_id: guestId,
          verified_by: "host-web",
          method: "in_person",
        }),
      });
      load();
    } catch (e: any) {
      setError(e.message);
    }
  };

  const handleMarkSubmitted = async (bookingId: string) => {
    try {
      await apiFetch(`/api/bookings/${bookingId}/mark-submitted`, {
        method: "POST",
        body: JSON.stringify({}),
      });
      load();
    } catch (e: any) {
      setError(e.message);
    }
  };

  const downloadFile = async (url: string, filename: string) => {
    const supabase = createClient();
    const { data }: any = await supabase.auth.getSession();
    const session = data?.session;

    const res = await fetch(url, {
      headers: {
        ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
      },
    });

    if (!res.ok) {
      alert("Errore nel download");
      return;
    }

    const blob = await res.blob();
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = blobUrl;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(blobUrl);
  };

  if (loading) return <p style={{ padding: 32 }}>Caricamento...</p>;
  if (error) return <p style={{ padding: 32, color: "red" }}>{error}</p>;

  return (
    <div style={{ padding: 32 }}>
      <h1>Prenotazioni</h1>
      <a href="/bookings/new" style={{ display: "inline-block", marginBottom: 16, padding: "8px 16px", background: "#2563eb", color: "white", borderRadius: 4, textDecoration: "none" }}>
  + Nuova prenotazione
</a>
      {bookings.length === 0 ? (
        <p>Nessuna prenotazione trovata.</p>
      ) : (
        <table style={{ borderCollapse: "collapse", width: "100%" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid #ccc" }}>
              <th style={{ textAlign: "left", padding: 8 }}>ID</th>
              <th style={{ textAlign: "left", padding: 8 }}>Check-in</th>
              <th style={{ textAlign: "left", padding: 8 }}>Check-out</th>
              <th style={{ textAlign: "left", padding: 8 }}>Notti</th>
              <th style={{ textAlign: "left", padding: 8 }}>Stato</th>
              <th style={{ textAlign: "left", padding: 8 }}>Azioni</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b.id} style={{ borderBottom: "1px solid #eee" }}>
                <td style={{ padding: 8 }}>
                  <a href={`/bookings/precheckin?id=${b.id}`} style={{ color: "#2563eb" }}>
                    {b.id?.slice(0, 8)}
                  </a>
                </td>
                <td style={{ padding: 8 }}>{b.check_in_date}</td>
                <td style={{ padding: 8 }}>{b.check_out_date}</td>
                <td style={{ padding: 8 }}>{b.nights}</td>
                <td style={{ padding: 8 }}>{b.status}</td>
                <td style={{ padding: 8 }}>
                  {b.status === "PRE_CHECKIN_COMPLETED" && b.guests?.length > 0 && (
                <button
  onClick={async () => {
    const supabase = createClient();
    const { data }: any = await supabase.auth.getSession();
    const session = data?.session;
    const res = await fetch(`${API_URL}/api/bookings/export-csv`, {
      headers: { Authorization: `Bearer ${session?.access_token}` },
    });
    if (!res.ok) {
      alert("Errore nell'esportazione");
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "prenotazioni.csv";
    a.click();
    URL.revokeObjectURL(url);
  }}
  style={{ marginLeft: 8, padding: "8px 16px", background: "#16a34a", color: "white", border: "none", borderRadius: 4 }}>
  Esporta CSV
</button>
                    <button
                      onClick={() => handleHostConfirm(b.id, b.guests[0].id)}
                      style={{ background: "#16a34a", color: "white", padding: "4px 8px", border: "none", borderRadius: 4, marginRight: 4 }}>
                      Registra verifica
                    </button>
                  )}
                  <button
                    onClick={() => downloadFile(`${API_URL}/api/bookings/${b.id}/contract-download`, `contratto_${b.id}.pdf`)}
                    style={{ background: "#2563eb", color: "white", padding: "4px 8px", border: "none", borderRadius: 4, marginRight: 4 }}>
                    Contratto
                  </button>
                  <button
                    onClick={() => downloadFile(`${API_URL}/api/bookings/${b.id}/receipt-download`, `ricevuta_${b.id}.pdf`)}
                    style={{ background: "#16a34a", color: "white", padding: "4px 8px", border: "none", borderRadius: 4, marginRight: 4 }}>
                    Ricevuta
                  </button>
                  <button
                    onClick={() => downloadFile(`${API_URL}/api/bookings/${b.id}/alloggiati-download`, `alloggiati_${b.id}.txt`)}
                    style={{ background: "#9333ea", color: "white", padding: "4px 8px", border: "none", borderRadius: 4, marginRight: 4 }}>
                    Alloggiati
                  </button>
                  {b.alloggiati_web_status !== "submitted" && (
                    <button
                      onClick={() => handleMarkSubmitted(b.id)}
                      style={{ background: "#f59e0b", color: "white", padding: "4px 8px", border: "none", borderRadius: 4 }}>
                      Segna come inviata
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
