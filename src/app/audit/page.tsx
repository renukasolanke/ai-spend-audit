"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import {
  ALL_TOOLS,
  getToolById,
  getPlansForTool,
  calculatePlanCost,
} from "@/lib/pricing-data";
import type { UseCase } from "@/lib/pricing-data";
import { formatCurrency } from "@/lib/utils";
import {
  Plus,
  Trash2,
  ArrowRight,
  Calculator,
  Users,
  Briefcase,
  AlertCircle,
  Loader2,
} from "lucide-react";

interface FormToolEntry {
  id: string; // unique form key
  toolId: string;
  planId: string;
  seats: number;
  monthlySpend: number;
  manualSpend: boolean; // true if user overrode the calculated spend
}

interface FormState {
  teamSize: number;
  useCase: UseCase;
  tools: FormToolEntry[];
}

const STORAGE_KEY = "stackaudit-form-state";

const DEFAULT_STATE: FormState = {
  teamSize: 5,
  useCase: "coding",
  tools: [],
};

function generateId() {
  return Math.random().toString(36).substring(2, 10);
}

export default function AuditFormPage() {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(DEFAULT_STATE);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        setForm(parsed);
      }
    } catch {
      // ignore parse errors
    }
  }, []);

  // Save to localStorage on every change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
    } catch {
      // ignore storage errors
    }
  }, [form]);

  const totalSpend = form.tools.reduce((sum, t) => sum + t.monthlySpend, 0);

  const addTool = useCallback(() => {
    // Find first tool not already added
    const usedToolIds = new Set(form.tools.map((t) => t.toolId));
    const available = ALL_TOOLS.find((t) => !usedToolIds.has(t.toolId));
    if (!available) return;

    const firstPlan = available.plans.find((p) => p.pricePerSeat > 0) || available.plans[0];
    const seats = firstPlan.isPerSeat ? form.teamSize : 1;
    const cost = calculatePlanCost(firstPlan, seats);

    setForm((prev) => ({
      ...prev,
      tools: [
        ...prev.tools,
        {
          id: generateId(),
          toolId: available.toolId,
          planId: firstPlan.planId,
          seats,
          monthlySpend: cost,
          manualSpend: false,
        },
      ],
    }));
  }, [form.tools, form.teamSize]);

  const removeTool = useCallback((id: string) => {
    setForm((prev) => ({
      ...prev,
      tools: prev.tools.filter((t) => t.id !== id),
    }));
  }, []);

  const updateTool = useCallback(
    (id: string, updates: Partial<FormToolEntry>) => {
      setForm((prev) => ({
        ...prev,
        tools: prev.tools.map((t) => {
          if (t.id !== id) return t;
          const updated = { ...t, ...updates };

          // Auto-calculate spend if not manually overridden
          if (!updates.manualSpend && !updated.manualSpend) {
            const plan = getToolById(updated.toolId)?.plans.find(
              (p) => p.planId === updated.planId
            );
            if (plan) {
              updated.monthlySpend = calculatePlanCost(plan, updated.seats);
            }
          }
          return updated;
        }),
      }));
    },
    []
  );

  const handleToolChange = useCallback(
    (id: string, newToolId: string) => {
      const tool = getToolById(newToolId);
      if (!tool) return;
      const firstPlan = tool.plans.find((p) => p.pricePerSeat > 0) || tool.plans[0];
      const seats = firstPlan.isPerSeat ? form.teamSize : 1;
      updateTool(id, {
        toolId: newToolId,
        planId: firstPlan.planId,
        seats,
        monthlySpend: calculatePlanCost(firstPlan, seats),
        manualSpend: false,
      });
    },
    [form.teamSize, updateTool]
  );

  const handlePlanChange = useCallback(
    (id: string, newPlanId: string, currentEntry: FormToolEntry) => {
      const plan = getToolById(currentEntry.toolId)?.plans.find(
        (p) => p.planId === newPlanId
      );
      if (!plan) return;
      const seats = plan.isPerSeat ? currentEntry.seats : currentEntry.seats;
      updateTool(id, {
        planId: newPlanId,
        seats,
        monthlySpend: calculatePlanCost(plan, seats),
        manualSpend: false,
      });
    },
    [updateTool]
  );

  const handleSubmit = async () => {
    if (form.tools.length === 0) {
      setError("Add at least one AI tool to audit.");
      return;
    }
    if (form.teamSize < 1) {
      setError("Team size must be at least 1.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          teamSize: form.teamSize,
          useCase: form.useCase,
          tools: form.tools.map((t) => ({
            toolId: t.toolId,
            planId: t.planId,
            seats: t.seats,
            monthlySpend: t.monthlySpend,
          })),
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to run audit");
      }

      const data = await res.json();
      router.push(`/audit/${data.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Header />
      <main style={{ paddingTop: 96, minHeight: "100vh" }} className="bg-grid">
        <div className="container-main" style={{ maxWidth: 820, paddingBottom: 120 }}>
          {/* Page header */}
          <div style={{ marginBottom: 48 }}>
            <h1
              style={{
                fontSize: "clamp(1.8rem, 3.5vw, 2.5rem)",
                fontWeight: 800,
                letterSpacing: "-0.03em",
                marginBottom: 12,
              }}
            >
              Audit your <span className="gradient-text">AI spend</span>
            </h1>
            <p style={{ color: "var(--text-secondary)", fontSize: "1.05rem" }}>
              Add the AI tools your team pays for. We&apos;ll find savings.
            </p>
          </div>

          {/* ---- TEAM INFO ---- */}
          <div
            className="glass-card-static"
            style={{ padding: 28, marginBottom: 24 }}
          >
            <h2
              style={{
                fontSize: "1rem",
                fontWeight: 600,
                marginBottom: 20,
                display: "flex",
                alignItems: "center",
                gap: 10,
              }}
            >
              <Users size={18} style={{ color: "var(--accent-blue)" }} />
              Team Info
            </h2>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 20,
              }}
            >
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "0.85rem",
                    color: "var(--text-secondary)",
                    marginBottom: 8,
                    fontWeight: 500,
                  }}
                >
                  Team size
                </label>
                <input
                  type="number"
                  className="input-field"
                  min={1}
                  max={10000}
                  value={form.teamSize}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      teamSize: Math.max(1, parseInt(e.target.value) || 1),
                    }))
                  }
                />
              </div>
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "0.85rem",
                    color: "var(--text-secondary)",
                    marginBottom: 8,
                    fontWeight: 500,
                  }}
                >
                  Primary use case
                </label>
                <select
                  className="select-field"
                  value={form.useCase}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      useCase: e.target.value as UseCase,
                    }))
                  }
                >
                  <option value="coding">💻 Coding</option>
                  <option value="writing">✍️ Writing</option>
                  <option value="data">📊 Data Analysis</option>
                  <option value="research">🔬 Research</option>
                  <option value="mixed">🔀 Mixed</option>
                </select>
              </div>
            </div>
          </div>

          {/* ---- TOOLS LIST ---- */}
          <div style={{ marginBottom: 24 }}>
            <h2
              style={{
                fontSize: "1rem",
                fontWeight: 600,
                marginBottom: 16,
                display: "flex",
                alignItems: "center",
                gap: 10,
              }}
            >
              <Briefcase size={18} style={{ color: "var(--accent-emerald)" }} />
              AI Tools ({form.tools.length})
            </h2>

            {form.tools.length === 0 && (
              <div
                className="glass-card-static"
                style={{
                  padding: "48px 24px",
                  textAlign: "center",
                }}
              >
                <p style={{ color: "var(--text-muted)", marginBottom: 16 }}>
                  No tools added yet. Click below to get started.
                </p>
              </div>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {form.tools.map((entry) => {
                const tool = getToolById(entry.toolId);
                const plans = getPlansForTool(entry.toolId);
                const usedToolIds = new Set(
                  form.tools.filter((t) => t.id !== entry.id).map((t) => t.toolId)
                );

                return (
                  <div
                    key={entry.id}
                    className="glass-card-static animate-fade-in"
                    style={{ padding: 24 }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        marginBottom: 16,
                      }}
                    >
                      <h3
                        style={{
                          fontSize: "0.95rem",
                          fontWeight: 600,
                          color: "var(--text-primary)",
                        }}
                      >
                        {tool?.toolName || entry.toolId}
                      </h3>
                      <button
                        onClick={() => removeTool(entry.id)}
                        style={{
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          color: "var(--text-muted)",
                          padding: 4,
                          borderRadius: 6,
                          transition: "color 0.2s",
                        }}
                        title="Remove tool"
                        onMouseOver={(e) =>
                          (e.currentTarget.style.color = "var(--accent-rose)")
                        }
                        onMouseOut={(e) =>
                          (e.currentTarget.style.color = "var(--text-muted)")
                        }
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>

                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
                        gap: 16,
                      }}
                    >
                      {/* Tool selector */}
                      <div>
                        <label
                          style={{
                            display: "block",
                            fontSize: "0.8rem",
                            color: "var(--text-muted)",
                            marginBottom: 6,
                          }}
                        >
                          Tool
                        </label>
                        <select
                          className="select-field"
                          value={entry.toolId}
                          onChange={(e) =>
                            handleToolChange(entry.id, e.target.value)
                          }
                        >
                          {ALL_TOOLS.map((t) => (
                            <option
                              key={t.toolId}
                              value={t.toolId}
                              disabled={usedToolIds.has(t.toolId)}
                            >
                              {t.toolName}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Plan selector */}
                      <div>
                        <label
                          style={{
                            display: "block",
                            fontSize: "0.8rem",
                            color: "var(--text-muted)",
                            marginBottom: 6,
                          }}
                        >
                          Plan
                        </label>
                        <select
                          className="select-field"
                          value={entry.planId}
                          onChange={(e) =>
                            handlePlanChange(entry.id, e.target.value, entry)
                          }
                        >
                          {plans.map((p) => (
                            <option key={p.planId} value={p.planId}>
                              {p.planName}
                              {p.pricePerSeat > 0
                                ? ` ($${p.pricePerSeat}${p.isPerSeat ? "/seat" : ""}/mo)`
                                : " (Free)"}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Seats */}
                      <div>
                        <label
                          style={{
                            display: "block",
                            fontSize: "0.8rem",
                            color: "var(--text-muted)",
                            marginBottom: 6,
                          }}
                        >
                          Seats
                        </label>
                        <input
                          type="number"
                          className="input-field"
                          min={1}
                          max={10000}
                          value={entry.seats}
                          onChange={(e) =>
                            updateTool(entry.id, {
                              seats: Math.max(
                                1,
                                parseInt(e.target.value) || 1
                              ),
                            })
                          }
                        />
                      </div>

                      {/* Monthly spend */}
                      <div>
                        <label
                          style={{
                            display: "block",
                            fontSize: "0.8rem",
                            color: "var(--text-muted)",
                            marginBottom: 6,
                          }}
                        >
                          Monthly spend ($)
                        </label>
                        <input
                          type="number"
                          className="input-field"
                          min={0}
                          step={1}
                          value={entry.monthlySpend}
                          onChange={(e) =>
                            updateTool(entry.id, {
                              monthlySpend: Math.max(
                                0,
                                parseFloat(e.target.value) || 0
                              ),
                              manualSpend: true,
                            })
                          }
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Add tool button */}
            {form.tools.length < ALL_TOOLS.length && (
              <button
                onClick={addTool}
                style={{
                  width: "100%",
                  marginTop: 12,
                  padding: "14px 20px",
                  background: "transparent",
                  border: "2px dashed var(--border-medium)",
                  borderRadius: "var(--radius)",
                  color: "var(--text-secondary)",
                  cursor: "pointer",
                  fontSize: "0.9rem",
                  fontWeight: 500,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  transition: "all 0.2s",
                  fontFamily: "Inter, sans-serif",
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.borderColor = "var(--accent-blue)";
                  e.currentTarget.style.color = "var(--accent-blue)";
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.borderColor = "var(--border-medium)";
                  e.currentTarget.style.color = "var(--text-secondary)";
                }}
              >
                <Plus size={18} />
                Add AI Tool
              </button>
            )}
          </div>

          {/* ---- ERROR ---- */}
          {error && (
            <div
              style={{
                padding: "12px 16px",
                background: "rgba(244, 63, 94, 0.1)",
                border: "1px solid rgba(244, 63, 94, 0.2)",
                borderRadius: "var(--radius-sm)",
                color: "#fb7185",
                fontSize: "0.9rem",
                display: "flex",
                alignItems: "center",
                gap: 8,
                marginBottom: 20,
              }}
            >
              <AlertCircle size={16} />
              {error}
            </div>
          )}

          {/* ---- STICKY SUBMIT BAR ---- */}
          <div
            style={{
              position: "fixed",
              bottom: 0,
              left: 0,
              right: 0,
              background: "rgba(6, 8, 15, 0.95)",
              backdropFilter: "blur(16px)",
              WebkitBackdropFilter: "blur(16px)",
              borderTop: "1px solid var(--border-subtle)",
              padding: "16px 24px",
              zIndex: 40,
            }}
          >
            <div
              style={{
                maxWidth: 820,
                margin: "0 auto",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: "0.8rem",
                    color: "var(--text-muted)",
                    marginBottom: 2,
                  }}
                >
                  Total monthly spend
                </div>
                <div
                  style={{
                    fontSize: "1.4rem",
                    fontWeight: 700,
                    fontFamily: "'JetBrains Mono', monospace",
                  }}
                >
                  {formatCurrency(totalSpend)}
                  <span
                    style={{
                      fontSize: "0.85rem",
                      fontWeight: 400,
                      color: "var(--text-muted)",
                      marginLeft: 4,
                    }}
                  >
                    /mo
                  </span>
                </div>
              </div>

              <button
                onClick={handleSubmit}
                disabled={isSubmitting || form.tools.length === 0}
                className="btn-primary"
                style={{
                  padding: "14px 32px",
                  fontSize: "1rem",
                  opacity:
                    isSubmitting || form.tools.length === 0 ? 0.5 : 1,
                  cursor:
                    isSubmitting || form.tools.length === 0
                      ? "not-allowed"
                      : "pointer",
                }}
              >
                {isSubmitting ? (
                  <>
                    <Loader2
                      size={18}
                      style={{ animation: "spin 1s linear infinite" }}
                    />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Calculator size={18} />
                    Run My Audit
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </main>
      <Footer />

      <style jsx>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </>
  );
}
