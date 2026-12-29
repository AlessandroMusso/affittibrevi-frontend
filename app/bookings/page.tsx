"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";

const API_URL = "https://affittibrevi-backend-production.up.railway.app";

export default function BookingsPage() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const load = () => {
    setLoading(true);
    fetch(`${API_URL}/api/bookings`)
      .then((res) => res.json())
      .then((data) => setBookings(data))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        router.push("/login");
        return;
      }
      load();
    });
  }, [router]);

  const handleHostConfirm = async (bookingId: string, guestId: string) => {
    try {
      const res = await fetch(`${API_URL}/api/bookings/${bookingId}/identity/host-confirm`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          guest_id: guestId,
          verified_by: "host-web",
          method: "in_person",
        }),
      });
      if (!res.ok) throw new Error("Errore nella conferma");
      load();
    } catch (e: any) {
      setError(e.message);
    }
  };

  const handleMarkSubmitted = async (bookingId: string) => {
    try {
      const res = await fetch(`${API_URL}/api/bookings/${bookingId}/mark-submitted`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      if (!res.ok) throw new Error("Errore nel segnare come inviata");
      load();
    } catch (e: any) {
      setError(e.message);
    }
  };

  const openPdf = (url: string) => {
    window.open(url, "_blank");
  };

  if (loading) return <p style={{ padding: 32 }}>Caricamento...</p>;
  if (error) return <p style={{ padding: 32, color: "red" }}>{error}</p>;

  return (
    <div style={{ padding: 32 }}>
      <h1>Prenotazioni</h1>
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
                      onClick={() => handleHostConfirm(b.id, b.guests[0].id)}
                      style={{ background: "#16a34a", color: "white", padding: "4px 8px", border: "none", borderRadius: 4, marginRight: 4 }}>
                      Registra verifica
                    </button>
                  )}
                  <button
                    onClick={() => openPdf(`${API_URL}/api/bookings/${b.id}/contract-download`)}
                    style={{ background: "#2563eb", color: "white", padding: "4px 8px", border: "none", borderRadius: 4, marginRight: 4 }}>
                    Contratto
                  </button>
                  <button
                    onClick={() => openPdf(`${API_URL}/api/bookings/${b.id}/receipt-download`)}
                    style={{ background: "#16a34a", color: "white", padding: "4px 8px", border: "none", borderRadius: 4, marginRight: 4 }}>
                    Ricevuta
                  </button>
                  <button
                    onClick={() => openPdf(`${API_URL}/api/bookings/${b.id}/alloggiati-download`)}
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
