"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";
import { apiFetch } from "@/lib/api";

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
    owner_name: "",
    owner_cf: "",
    owner_birth_place: "",
    owner_birth_date: "",
    owner_residence: "",
    cadastral_foglio: "",
    cadastral_particella: "",
    cadastral_subalterno: "",
  });
  const router = useRouter();

  const load = () => {
    setLoading(true);
    apiFetch<any[]>("/api/properties")
      .then((data) => setProperties(data))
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await apiFetch("/api/properties", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setForm({
        name: "", address: "", city: "", region: "", cin: "", max_guests: 2,
        owner_name: "", owner_cf: "", owner_birth_place: "", owner_birth_date: "",
        owner_residence: "", cadastral_foglio: "", cadastral_particella: "", cadastral_subalterno: "",
      });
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
            <li key={p.id} style={{ marginBottom: 8 }}>
              <strong>{p.name}</strong> — {p.address}
              {p.city ? `, ${p.city}` : ""}
              {p.owner_name && (
                <span style={{ fontSize: 12, color: "#666", display: "block" }}>
                  Locatore: {p.owner_name} ({p.owner_cf}) — CIN: {p.cin}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}

      <h2 style={{ marginTop: 32 }}>Nuovo immobile</h2>
      {error && <p style={{ color: "red" }}>{error}</p>}
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 8, maxWidth: 500 }}>
        <h3 style={{ margin: "8px 0 0" }}>Dati immobile</h3>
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

        <h3 style={{ margin: "16px 0 0" }}>Dati locatore</h3>
        <input placeholder="Nome e cognome locatore" value={form.owner_name}
          onChange={(e) => setForm({ ...form, owner_name: e.target.value })} />
        <input placeholder="Codice Fiscale locatore" value={form.owner_cf}
          onChange={(e) => setForm({ ...form, owner_cf: e.target.value })} />
        <input placeholder="Luogo di nascita locatore" value={form.owner_birth_place}
          onChange={(e) => setForm({ ...form, owner_birth_place: e.target.value })} />
        <input type="date" placeholder="Data di nascita locatore" value={form.owner_birth_date}
          onChange={(e) => setForm({ ...form, owner_birth_date: e.target.value })} />
        <input placeholder="Residenza locatore (indirizzo completo)" value={form.owner_residence}
          onChange={(e) => setForm({ ...form, owner_residence: e.target.value })} />

        <h3 style={{ margin: "16px 0 0" }}>Dati catastali</h3>
        <input placeholder="Foglio" value={form.cadastral_foglio}
          onChange={(e) => setForm({ ...form, cadastral_foglio: e.target.value })} />
        <input placeholder="Particella" value={form.cadastral_particella}
          onChange={(e) => setForm({ ...form, cadastral_particella: e.target.value })} />
        <input placeholder="Subalterno" value={form.cadastral_subalterno}
          onChange={(e) => setForm({ ...form, cadastral_subalterno: e.target.value })} />

        <button type="submit" style={{ padding: 8, background: "#2563eb", color: "white", border: "none", borderRadius: 4, marginTop: 8 }}>
          Crea immobile
        </button>
      </form>
    </div>
  );
}
