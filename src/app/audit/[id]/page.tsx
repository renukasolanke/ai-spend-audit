"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { formatCurrency } from "@/lib/utils";
import {
  TrendingDown,
  ArrowRight,
  Share2,
  Copy,
  Check,
  Mail,
  Building2,
  UserCircle,
  Sparkles,
  AlertCircle,
  ExternalLink,
  Loader2,
} from "lucide-react";

interface Recommendation {
  toolName: string;
  currentPlan: string;
  currentSpend: number;
  seats: number;
  recommendedAction: string;
  recommendedPlan: string | null;
  newSpend: number;
  savings: number;
  reasoning: string;
  status: "overspending" | "can_optimize" | "optimal";
}

interface AuditData {
  id: string;
  recommendations: Recommendation[];
  totalCurrentSpend: number;
  totalOptimizedSpend: number;
  totalMonthlySavings: number;
  totalAnnualSavings: number;
  savingsTier: string;
  teamSize: number;
  useCase: string;
  aiSummary?: string;
}

export default function AuditResultsPage() {
  const params = useParams();
  const auditId = params.id as string;

  const [audit, setAudit] = useState<AuditData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [leadSubmitted, setLeadSubmitted] = useState(false);
  const [leadLoading, setLeadLoading] = useState(false);
  const [leadForm, setLeadForm] = useState({ email: "", companyName: "", role: "", honeypot: "" });
  const [animatedSavings, setAnimatedSavings] = useState(0);

  useEffect(() => {
    async function fetchAudit() {
      try {
        const res = await fetch(`/api/audit/${auditId}`);
        if (!res.ok) throw new Error("Audit not found");
        const data = await res.json();
        setAudit(data);
        if (data.aiSummary) setAiSummary(data.aiSummary);
      } catch {
        setError("Audit not found. It may have expired.");
      } finally {
        setLoading(false);
      }
    }
    fetchAudit();
  }, [auditId]);

  // Fetch AI summary
  useEffect(() => {
    if (!audit || aiSummary) return;
    setSummaryLoading(true);
    fetch("/api/summary", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(audit),
    })
      .then((r) => r.json())
      .then((d) => setAiSummary(d.summary))
      .catch(() => setAiSummary(null))
      .finally(() => setSummaryLoading(false));
  }, [audit, aiSummary]);

  // Count-up animation
  useEffect(() => {
    if (!audit) return;
    const target = audit.totalMonthlySavings;
    const duration = 1500;
    const steps = 60;
    const increment = target / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        setAnimatedSavings(target);
        clearInterval(timer);
      } else {
        setAnimatedSavings(Math.round(current));
      }
    }, duration / steps);
    return () => clearInterval(timer);
  }, [audit]);

  const copyLink = useCallback(() => {
    const url = `${window.location.origin}/audit/${auditId}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [auditId]);

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadForm.email || leadLoading) return;
    setLeadLoading(true);
    try {
      await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...leadForm,
          auditId,
          savingsTier: audit?.savingsTier,
          monthlySavings: audit?.totalMonthlySavings,
          annualSavings: audit?.totalAnnualSavings,
        }),
      });
      setLeadSubmitted(true);
    } catch {
      // silently handle
    } finally {
      setLeadLoading(false);
    }
  };

  if (loading) {
    return (
      <>
        <Header />
        <main style={{ paddingTop: 120, minHeight: "100vh" }} className="bg-grid">
          <div className="container-main" style={{ maxWidth: 820, textAlign: "center" }}>
            <Loader2 size={40} style={{ color: "var(--accent-blue)", animation: "spin 1s linear infinite" }} />
            <p style={{ color: "var(--text-secondary)", marginTop: 16 }}>Loading your audit...</p>
          </div>
        </main>
        <style jsx>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
      </>
    );
  }

  if (error || !audit) {
    return (
      <>
        <Header />
        <main style={{ paddingTop: 120, minHeight: "100vh" }} className="bg-grid">
          <div className="container-main" style={{ maxWidth: 820, textAlign: "center" }}>
            <AlertCircle size={48} style={{ color: "var(--accent-rose)", marginBottom: 16 }} />
            <h1 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: 12 }}>Audit Not Found</h1>
            <p style={{ color: "var(--text-secondary)", marginBottom: 24 }}>{error}</p>
            <Link href="/audit" className="btn-primary">Run a New Audit</Link>
          </div>
        </main>
      </>
    );
  }

  const statusConfig = {
    overspending: { label: "Overspending", className: "badge-overspending", icon: "🔴" },
    can_optimize: { label: "Can Optimize", className: "badge-optimize", icon: "🟡" },
    optimal: { label: "Optimal", className: "badge-optimal", icon: "🟢" },
  };

  return (
    <>
      <Header />
      <main style={{ paddingTop: 96, minHeight: "100vh" }} className="bg-grid bg-radial-glow">
        <div className="container-main" style={{ maxWidth: 820, paddingBottom: 80 }}>
          {/* HERO SAVINGS */}
          <div className="glass-card-static animate-fade-in-up" style={{ padding: "48px 32px", textAlign: "center", marginBottom: 32, borderColor: audit.totalMonthlySavings > 0 ? "rgba(16, 185, 129, 0.2)" : "var(--border-subtle)", background: audit.totalMonthlySavings > 0 ? "linear-gradient(145deg, rgba(16, 185, 129, 0.05), rgba(59, 130, 246, 0.03))" : "var(--gradient-card)" }}>
            <div style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 600 }}>
              {audit.totalMonthlySavings > 0 ? "Total potential savings" : "Audit complete"}
            </div>

            {audit.totalMonthlySavings > 0 ? (
              <>
                <div style={{ fontSize: "clamp(2.5rem, 6vw, 4rem)", fontWeight: 800, fontFamily: "'JetBrains Mono', monospace", lineHeight: 1 }} className="gradient-text-savings">
                  {formatCurrency(animatedSavings)}
                  <span style={{ fontSize: "clamp(1rem, 2vw, 1.5rem)", WebkitTextFillColor: "var(--text-muted)" }}>/mo</span>
                </div>
                <div style={{ fontSize: "1.1rem", color: "var(--text-secondary)", marginTop: 8, fontFamily: "'JetBrains Mono', monospace" }}>
                  {formatCurrency(audit.totalAnnualSavings)}/year
                </div>
              </>
            ) : (
              <div style={{ fontSize: "clamp(1.5rem, 3vw, 2rem)", fontWeight: 700 }} className="gradient-text-savings">
                ✅ You&apos;re spending well
              </div>
            )}

            <div style={{ marginTop: 16 }}>
              <span className={`badge ${audit.savingsTier === "high" ? "badge-overspending" : audit.savingsTier === "medium" ? "badge-optimize" : "badge-optimal"}`}>
                {audit.savingsTier === "high" ? "🔥 Major Savings Found" : audit.savingsTier === "medium" ? "💡 Good Savings Available" : audit.savingsTier === "low" ? "📊 Minor Optimizations" : "✅ Already Optimized"}
              </span>
            </div>

            <div style={{ marginTop: 20, display: "flex", justifyContent: "center", gap: 24, color: "var(--text-muted)", fontSize: "0.85rem" }}>
              <span>Team: {audit.teamSize}</span>
              <span>Use case: {audit.useCase}</span>
              <span>Tools: {audit.recommendations.length}</span>
            </div>
          </div>

          {/* AI SUMMARY */}
          <div className="glass-card-static animate-fade-in-up" style={{ padding: 28, marginBottom: 32, borderLeft: "3px solid var(--accent-purple)", animationDelay: "0.15s" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12, fontSize: "0.85rem", color: "var(--accent-purple)", fontWeight: 600 }}>
              <Sparkles size={16} />
              AI-Powered Summary
            </div>
            {summaryLoading ? (
              <div className="skeleton" style={{ height: 80, width: "100%" }} />
            ) : (
              <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem", lineHeight: 1.7, fontStyle: "italic" }}>
                {aiSummary || "Summary unavailable."}
              </p>
            )}
          </div>

          {/* PER-TOOL BREAKDOWN */}
          <h2 style={{ fontSize: "1.2rem", fontWeight: 700, marginBottom: 16, display: "flex", alignItems: "center", gap: 10 }}>
            <TrendingDown size={20} style={{ color: "var(--accent-emerald)" }} />
            Tool-by-Tool Breakdown
          </h2>

          <div className="stagger-children" style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 40 }}>
            {audit.recommendations.map((rec, i) => {
              const cfg = statusConfig[rec.status];
              return (
                <div key={i} className="glass-card-static" style={{ padding: 24 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16, flexWrap: "wrap", gap: 8 }}>
                    <div>
                      <h3 style={{ fontSize: "1.05rem", fontWeight: 600, marginBottom: 4 }}>{rec.toolName}</h3>
                      <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>{rec.currentPlan} · {rec.seats} seat{rec.seats > 1 ? "s" : ""}</span>
                    </div>
                    <span className={`badge ${cfg.className}`}>{cfg.icon} {cfg.label}</span>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr auto", alignItems: "center", gap: 12, marginBottom: 16, padding: "16px 0", borderTop: "1px solid var(--border-subtle)", borderBottom: "1px solid var(--border-subtle)" }}>
                    <div style={{ textAlign: "center" }}>
                      <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginBottom: 4 }}>Current</div>
                      <div style={{ fontSize: "1.1rem", fontWeight: 600, fontFamily: "'JetBrains Mono', monospace" }}>{formatCurrency(rec.currentSpend)}/mo</div>
                    </div>
                    <ArrowRight size={16} style={{ color: "var(--text-muted)" }} />
                    <div style={{ textAlign: "center" }}>
                      <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginBottom: 4 }}>Recommended</div>
                      <div style={{ fontSize: "1.1rem", fontWeight: 600, fontFamily: "'JetBrains Mono', monospace", color: rec.savings > 0 ? "var(--accent-emerald)" : "var(--text-primary)" }}>{formatCurrency(rec.newSpend)}/mo</div>
                    </div>
                    <div style={{ textAlign: "center", padding: "8px 16px", borderRadius: 8, background: rec.savings > 0 ? "rgba(16, 185, 129, 0.1)" : "transparent" }}>
                      <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginBottom: 4 }}>Savings</div>
                      <div style={{ fontSize: "1.1rem", fontWeight: 700, fontFamily: "'JetBrains Mono', monospace", color: rec.savings > 0 ? "var(--accent-emerald)" : "var(--text-muted)" }}>{rec.savings > 0 ? `-${formatCurrency(rec.savings)}` : "$0"}</div>
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
                    <span style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--accent-blue)" }}>→</span>
                    <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--accent-blue)" }}>{rec.recommendedAction}</span>
                  </div>
                  <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", lineHeight: 1.6 }}>{rec.reasoning}</p>
                </div>
              );
            })}
          </div>

          {/* CREDEX CTA */}
          {audit.savingsTier === "high" && (
            <div className="glass-card-static animate-fade-in-up" style={{ padding: 32, marginBottom: 32, borderColor: "rgba(59, 130, 246, 0.3)", background: "linear-gradient(145deg, rgba(59, 130, 246, 0.08), rgba(99, 102, 241, 0.04))", textAlign: "center" }}>
              <div style={{ fontSize: "1.5rem", marginBottom: 12 }}>💰</div>
              <h3 style={{ fontSize: "1.2rem", fontWeight: 700, marginBottom: 8 }}>Save even more with Credex</h3>
              <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem", marginBottom: 20, maxWidth: 500, margin: "0 auto 20px", lineHeight: 1.7 }}>
                With {formatCurrency(audit.totalMonthlySavings)}/mo in savings potential, Credex&apos;s discounted AI infrastructure credits could save you an additional 15-30%.
              </p>
              <a href="https://credex.co" target="_blank" rel="noopener noreferrer" className="btn-primary" style={{ padding: "14px 32px" }}>
                Book Free Consultation <ExternalLink size={16} />
              </a>
            </div>
          )}

          {audit.savingsTier === "medium" && (
            <div className="glass-card-static" style={{ padding: 24, marginBottom: 32, borderColor: "rgba(59, 130, 246, 0.15)" }}>
              <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)", textAlign: "center" }}>
                💡 Want to save even more? <a href="https://credex.co" target="_blank" rel="noopener noreferrer" style={{ color: "var(--accent-blue)", textDecoration: "none", fontWeight: 600 }}>Credex offers discounted AI credits</a> that could reduce your spend further.
              </p>
            </div>
          )}

          {(audit.savingsTier === "low" || audit.savingsTier === "optimal") && (
            <div className="glass-card-static" style={{ padding: 24, marginBottom: 32, textAlign: "center" }}>
              <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)" }}>
                ✅ You&apos;re spending efficiently. We&apos;ll notify you when new optimizations apply to your stack.
              </p>
            </div>
          )}

          {/* LEAD CAPTURE */}
          {!leadSubmitted ? (
            <div className="glass-card-static" style={{ padding: 32, marginBottom: 32 }}>
              <h3 style={{ fontSize: "1.1rem", fontWeight: 600, marginBottom: 8, display: "flex", alignItems: "center", gap: 8 }}>
                <Mail size={18} style={{ color: "var(--accent-blue)" }} />
                {audit.totalMonthlySavings > 100 ? "Get your full report" : "Stay updated"}
              </h3>
              <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: 20 }}>
                {audit.totalMonthlySavings > 100 ? "We'll email you the full report and notify you of new savings opportunities." : "We'll notify you when new optimization opportunities apply to your stack."}
              </p>
              <form onSubmit={handleLeadSubmit}>
                {/* Honeypot - hidden from real users */}
                <input type="text" name="website" value={leadForm.honeypot} onChange={(e) => setLeadForm((p) => ({ ...p, honeypot: e.target.value }))} style={{ position: "absolute", left: -9999, opacity: 0, height: 0 }} tabIndex={-1} autoComplete="off" aria-hidden="true" />

                <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 12 }}>
                  <input type="email" className="input-field" placeholder="Email address *" required value={leadForm.email} onChange={(e) => setLeadForm((p) => ({ ...p, email: e.target.value }))} />
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <Building2 size={14} style={{ color: "var(--text-muted)", flexShrink: 0 }} />
                      <input type="text" className="input-field" placeholder="Company (optional)" value={leadForm.companyName} onChange={(e) => setLeadForm((p) => ({ ...p, companyName: e.target.value }))} />
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <UserCircle size={14} style={{ color: "var(--text-muted)", flexShrink: 0 }} />
                      <input type="text" className="input-field" placeholder="Role (optional)" value={leadForm.role} onChange={(e) => setLeadForm((p) => ({ ...p, role: e.target.value }))} />
                    </div>
                  </div>
                  <button type="submit" className="btn-primary" disabled={leadLoading} style={{ width: "100%", padding: "14px", opacity: leadLoading ? 0.6 : 1 }}>
                    {leadLoading ? "Submitting..." : audit.totalMonthlySavings > 100 ? "Get My Full Report" : "Notify Me of Savings"}
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="glass-card-static" style={{ padding: 24, marginBottom: 32, textAlign: "center", borderColor: "rgba(16, 185, 129, 0.2)" }}>
              <Check size={24} style={{ color: "var(--accent-emerald)", marginBottom: 8 }} />
              <p style={{ color: "var(--accent-emerald)", fontWeight: 600 }}>Thanks! Check your email for the full report.</p>
            </div>
          )}

          {/* SHARE */}
          <div className="glass-card-static" style={{ padding: 24, textAlign: "center" }}>
            <h3 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: 12, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
              <Share2 size={16} style={{ color: "var(--accent-blue)" }} />
              Share your audit
            </h3>
            <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
              <button onClick={copyLink} className="btn-secondary" style={{ padding: "10px 20px", fontSize: "0.85rem" }}>
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? "Copied!" : "Copy Link"}
              </button>
              <a href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(`Just audited my team's AI tool spend with @StackAudit — found ${formatCurrency(audit.totalMonthlySavings)}/mo in savings! Try it free:`)}&url=${encodeURIComponent(`${typeof window !== "undefined" ? window.location.origin : ""}/audit/${auditId}`)}`} target="_blank" rel="noopener noreferrer" className="btn-secondary" style={{ padding: "10px 20px", fontSize: "0.85rem" }}>
                Share on X
              </a>
            </div>
          </div>
        </div>
      </main>
      <Footer />
      <style jsx>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </>
  );
}
