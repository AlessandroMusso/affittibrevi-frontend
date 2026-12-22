"use client";
import { useEffect, useState } from "react";

const API_URL = "https://affittibrevi-backend-production.up.railway.app";

export default function BookingsPage() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`${API_URL}/api/bookings`)
      .then((res) => {
        if (!res.ok) throw new Error("Errore nel caricamento");
        return res.json();
      })
      .then((data) => setBookings(data))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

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
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
