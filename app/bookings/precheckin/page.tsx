"use client";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";

const API_URL = "https://affittibrevi-backend-production.up.railway.app";

function PrecheckinForm() {
  const searchParams = useSearchParams();
  const bookingId = searchParams.get("id");

  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    sex: "M",
    date_of_birth: "",
    place_of_birth: "",
    citizenship: "IT",
    document_type: "CI",
    document_number: "",
    document_issue_place: "",
    role: "capofamiglia",
  });
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setError(null);
    if (!bookingId) {
      setError("ID prenotazione mancante");
      return;
    }
    try {
      const res = await fetch(`${API_URL}/api/bookings/${bookingId}/precheckin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guests: [form] }),
      });
      if (!res.ok) throw new Error("Errore nell'invio del pre-check-in");
      const data = await res.json();
      setMessage(`Pre-check-in inviato! Stato: ${data.status}`);
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div style={{ padding: 32, maxWidth: 500 }}>
      <h1>Pre-check-in</h1>
      <p style={{ fontSize: 12, color: "#666" }}>Prenotazione: {bookingId}</p>

      {message && <p style={{ color: "green" }}>{message}</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <input placeholder="Nome" value={form.first_name}
          onChange={(e) => setForm({ ...form, first_name: e.target.value })} required />
        <input placeholder="Cognome" value={form.last_name}
          onChange={(e) => setForm({ ...form, last_name: e.target.value })} required />
        <select value={form.sex} onChange={(e) => setForm({ ...form, sex: e.target.value })}>
          <option value="M">Maschio</option>
          <option value="F">Femmina</option>
        </select>
        <input type="date" placeholder="Data di nascita" value={form.date_of_birth}
          onChange={(e) => setForm({ ...form, date_of_birth: e.target.value })} required />
        <input placeholder="Luogo di nascita" value={form.place_of_birth}
          onChange={(e) => setForm({ ...form, place_of_birth: e.target.value })} />
        <input placeholder="Cittadinanza (es. IT)" value={form.citizenship}
          onChange={(e) => setForm({ ...form, citizenship: e.target.value })} />
        <input placeholder="Tipo documento (CI/Passaporto)" value={form.document_type}
          onChange={(e) => setForm({ ...form, document_type: e.target.value })} />
        <input placeholder="Numero documento" value={form.document_number}
          onChange={(e) => setForm({ ...form, document_number: e.target.value })} />
        <input placeholder="Luogo rilascio" value={form.document_issue_place}
          onChange={(e) => setForm({ ...form, document_issue_place: e.target.value })} />
        <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
          <option value="capofamiglia">Capofamiglia</option>
          <option value="familiare">Familiare</option>
          <option value="ospite">Ospite</option>
        </select>
        <button type="submit" style={{ padding: 8, background: "#2563eb", color: "white", border: "none", borderRadius: 4 }}>
          Invia pre-check-in
        </button>
      </form>
    </div>
  );
}

export default function PrecheckinPage() {
  return (
    <Suspense fallback={<p style={{ padding: 32 }}>Caricamento...</p>}>
      <PrecheckinForm />
    </Suspense>
  );
}
