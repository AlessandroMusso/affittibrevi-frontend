"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";

const API_URL = "https://affittibrevi-backend-production.up.railway.app";

export default function PropertiesPage() {
  const [properties, setProperties] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    address: "",
    city: "",
    region: "",
    cin: "",
    max_guests: 2,
  });
  const router = useRouter();

  const load = () => {
    setLoading(true);
    fetch(`${API_URL}/api/properties`)
      .then((res) => res.json())
      .then((data) => setProperties(data))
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const res = await fetch(`${API_URL}/api/properties`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("Errore nella creazione");
      setForm({ name: "", address: "", city: "", region: "", cin: "", max_guests: 2 });
      load();
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div style={{ padding: 32 }}>
      <h1>Immobili</h1>

      {loading ? (
        <p>Caricamento...</p>
      ) : properties.length === 0 ? (
        <p>Nessun immobile trovato.</p>
      ) : (
        <ul>
          {properties.map((p) => (
            <li key={p.id}>
              <strong>{p.name}</strong> — {p.address}
              {p.city ? `, ${p.city}` : ""}
            </li>
          ))}
        </ul>
      )}

      <h2 style={{ marginTop: 32 }}>Nuovo immobile</h2>
      {error && <p style={{ color: "red" }}>{error}</p>}
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 8, maxWidth: 400 }}>
        <input placeholder="Nome" value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <input placeholder="Indirizzo" value={form.address}
          onChange={(e) => setForm({ ...form, address: e.target.value })} required />
        <input placeholder="Città" value={form.city}
          onChange={(e) => setForm({ ...form, city: e.target.value })} />
        <input placeholder="Regione" value={form.region}
          onChange={(e) => setForm({ ...form, region: e.target.value })} />
        <input placeholder="CIN" value={form.cin}
          onChange={(e) => setForm({ ...form, cin: e.target.value })} />
        <input type="number" placeholder="Max ospiti" value={form.max_guests}
          onChange={(e) => setForm({ ...form, max_guests: Number(e.target.value) })} />
        <button type="submit" style={{ padding: 8, background: "#2563eb", color: "white", border: "none", borderRadius: 4 }}>
          Crea immobile
        </button>
      </form>
    </div>
  );
}
