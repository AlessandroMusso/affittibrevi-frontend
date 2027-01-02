"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";
import { apiFetch } from "@/lib/api";

export default function NewBookingPage() {
  const [properties, setProperties] = useState<any[]>([]);
  const [form, setForm] = useState({
    property_id: "",
    check_in_date: "",
    check_out_date: "",
  });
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
      apiFetch<any[]>("/api/properties")
        .then((data) => setProperties(data))
        .catch((e) => setError(e.message));
    });
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await apiFetch<any>("/api/bookings", {
        method: "POST",
        body: JSON.stringify(form),
      });
      router.push("/bookings");
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div style={{ padding: 32, maxWidth: 500 }}>
      <h1>Nuova prenotazione</h1>
      {error && <p style={{ color: "red" }}>{error}</p>}
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <select value={form.property_id}
          onChange={(e) => setForm({ ...form, property_id: e.target.value })} required>
          <option value="">Seleziona immobile</option>
          {properties.map((p) => (
            <option key={p.id} value={p.id}>{p.name} — {p.address}</option>
          ))}
        </select>
        <input type="date" value={form.check_in_date}
          onChange={(e) => setForm({ ...form, check_in_date: e.target.value })} required />
        <input type="date" value={form.check_out_date}
          onChange={(e) => setForm({ ...form, check_out_date: e.target.value })} required />
        <button type="submit" style={{ padding: 8, background: "#2563eb", color: "white", border: "none", borderRadius: 4 }}>
          Crea prenotazione
        </button>
      </form>
    </div>
  );
}
