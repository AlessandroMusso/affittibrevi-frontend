import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "Affitti Brevi" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it">
      <body>
        <nav style={{ padding: 16, borderBottom: "1px solid #ddd" }}>
          <a href="/" style={{ marginRight: 16 }}>Home</a>
          <a href="/dashboard" style={{ marginRight: 16 }}>Dashboard</a>
          <a href="/bookings" style={{ marginRight: 16 }}>Prenotazioni</a>
          <a href="/properties" style={{ marginRight: 16 }}>Immobili</a> 
          <a href="/compliance">Conformità</a>
          <a href="/audit" style={{ marginRight: 16 }}>Audit</a>
        </nav>
        {children}
      </body>
    </html>
  );
}
