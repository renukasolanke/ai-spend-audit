import Link from "next/link";
import { BarChart3 } from "lucide-react";

export default function Footer() {
  return (
    <footer
      style={{
        borderTop: "1px solid var(--border-subtle)",
        background: "var(--bg-secondary)",
        padding: "48px 0 32px",
      }}
    >
      <div className="container-main">
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: 40,
            marginBottom: 40,
          }}
        >
          {/* Brand */}
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  background: "var(--gradient-cta)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <BarChart3 size={18} color="white" />
              </div>
              <span style={{ fontSize: "1rem", fontWeight: 700 }}>
                Stack<span style={{ color: "var(--accent-blue)" }}>Audit</span>
              </span>
            </div>
            <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", lineHeight: 1.6 }}>
              Free AI spend audit for startups. Find out if you&apos;re overspending on AI tools.
            </p>
          </div>

          {/* Product */}
          <div>
            <h4 style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 16 }}>
              Product
            </h4>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <Link href="/audit" style={{ color: "var(--text-muted)", textDecoration: "none", fontSize: "0.9rem", transition: "color 0.2s" }}>
                Run Audit
              </Link>
              <Link href="/#how-it-works" style={{ color: "var(--text-muted)", textDecoration: "none", fontSize: "0.9rem" }}>
                How It Works
              </Link>
            </div>
          </div>

          {/* Credex */}
          <div>
            <h4 style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 16 }}>
              Credex
            </h4>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <span style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
                Discounted AI credits
              </span>
              <span style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
                Enterprise solutions
              </span>
            </div>
          </div>
        </div>

        <div
          style={{
            borderTop: "1px solid var(--border-subtle)",
            paddingTop: 24,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 16,
          }}
        >
          <p style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>
            © {new Date().getFullYear()} StackAudit by Credex. All rights reserved.
          </p>
          <p style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>
            Pricing data sourced from official vendor pages. Updated May 2026.
          </p>
        </div>
      </div>
    </footer>
  );
}
