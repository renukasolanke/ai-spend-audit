"use client";

import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import {
  BarChart3,
  ArrowRight,
  Zap,
  Shield,
  TrendingDown,
  ClipboardCheck,
  Share2,
  Mail,
  ChevronDown,
  Sparkles,
} from "lucide-react";
import { useState } from "react";

const TOOLS = [
  { name: "Cursor", color: "#00d4aa" },
  { name: "GitHub Copilot", color: "#6e40c9" },
  { name: "Claude", color: "#d4a574" },
  { name: "ChatGPT", color: "#10a37f" },
  { name: "Gemini", color: "#4285f4" },
  { name: "Windsurf", color: "#00b4d8" },
  { name: "OpenAI API", color: "#412991" },
  { name: "Anthropic API", color: "#cc785c" },
];

const STEPS = [
  {
    icon: ClipboardCheck,
    title: "Input your AI tools",
    description: "Tell us what tools your team uses, which plans, and your monthly spend. Takes 2 minutes.",
    color: "var(--accent-blue)",
  },
  {
    icon: TrendingDown,
    title: "Get instant audit",
    description: "Our engine evaluates every tool for plan right-sizing, cheaper alternatives, and redundant spend.",
    color: "var(--accent-emerald)",
  },
  {
    icon: Share2,
    title: "Save & share",
    description: "Get your personalized report with total savings. Share with your team via a unique link.",
    color: "var(--accent-purple)",
  },
];

const FAQS = [
  {
    q: "Is this really free?",
    a: "Yes, completely free. No credit card, no login required. You see your full audit before we ask for an email address.",
  },
  {
    q: "How accurate is the audit?",
    a: "Every pricing number is sourced from official vendor pages (documented in our PRICING_DATA.md). The recommendations use rule-based logic that a finance team would agree with — no AI hallucination in the audit engine.",
  },
  {
    q: "What is Credex?",
    a: "Credex sells discounted AI infrastructure credits sourced from companies that overforecast or pivoted. If your audit shows significant savings potential, Credex can help capture even more through discounted credits.",
  },
  {
    q: "Will you spam me?",
    a: "No. Email is entirely optional and only asked after you've seen your full audit. We send one confirmation email, and for high-savings cases, a Credex advisor may reach out once.",
  },
  {
    q: "Which AI tools do you support?",
    a: "Cursor, GitHub Copilot, Claude, ChatGPT, Anthropic API, OpenAI API, Gemini, and Windsurf. We're adding more regularly.",
  },
];

export default function HomePage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <>
      <Header />
      <main>
        {/* ============================================================
            HERO SECTION
            ============================================================ */}
        <section
          className="bg-grid bg-radial-glow"
          style={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            paddingTop: 80,
          }}
        >
          <div className="container-main" style={{ textAlign: "center", maxWidth: 800, margin: "0 auto", padding: "0 24px" }}>
            {/* Badge */}
            <div
              className="animate-fade-in"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "6px 16px",
                borderRadius: 100,
                background: "rgba(59, 130, 246, 0.1)",
                border: "1px solid rgba(59, 130, 246, 0.2)",
                marginBottom: 32,
                fontSize: "0.85rem",
                color: "var(--accent-blue-hover)",
              }}
            >
              <Sparkles size={14} />
              Free — no login required
            </div>

            <h1
              className="animate-fade-in-up"
              style={{
                fontSize: "clamp(2.2rem, 5vw, 3.8rem)",
                fontWeight: 800,
                lineHeight: 1.1,
                letterSpacing: "-0.03em",
                marginBottom: 24,
              }}
            >
              Your team is overspending on{" "}
              <span className="gradient-text">AI tools.</span>
              <br />
              Find out by how much.
            </h1>

            <p
              className="animate-fade-in-up"
              style={{
                fontSize: "clamp(1rem, 2vw, 1.2rem)",
                color: "var(--text-secondary)",
                maxWidth: 600,
                margin: "0 auto 40px",
                lineHeight: 1.7,
                animationDelay: "0.15s",
              }}
            >
              Free instant audit across Cursor, GitHub Copilot, Claude, ChatGPT & more.
              See exactly where you&apos;re paying too much — and what to do about it.
            </p>

            <div
              className="animate-fade-in-up"
              style={{
                display: "flex",
                gap: 16,
                justifyContent: "center",
                flexWrap: "wrap",
                animationDelay: "0.3s",
              }}
            >
              <Link href="/audit" className="btn-primary btn-primary-large">
                Run Free Audit
                <ArrowRight size={18} />
              </Link>
              <a href="#how-it-works" className="btn-secondary" style={{ padding: "16px 32px", fontSize: "1.05rem" }}>
                How it works
              </a>
            </div>

            {/* Trust signals */}
            <div
              className="animate-fade-in"
              style={{
                marginTop: 48,
                display: "flex",
                justifyContent: "center",
                gap: 32,
                flexWrap: "wrap",
                animationDelay: "0.5s",
              }}
            >
              {[
                { icon: Shield, text: "No login required" },
                { icon: Zap, text: "2-minute audit" },
                { icon: Mail, text: "Email optional" },
              ].map((item) => (
                <div
                  key={item.text}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    color: "var(--text-muted)",
                    fontSize: "0.85rem",
                  }}
                >
                  <item.icon size={16} style={{ color: "var(--accent-emerald)" }} />
                  {item.text}
                </div>
              ))}
            </div>

            {/* Tool logos strip */}
            <div
              style={{
                marginTop: 64,
                display: "flex",
                justifyContent: "center",
                gap: 16,
                flexWrap: "wrap",
              }}
            >
              {TOOLS.map((tool) => (
                <div
                  key={tool.name}
                  className="animate-fade-in"
                  style={{
                    padding: "8px 16px",
                    borderRadius: 8,
                    background: "var(--bg-card)",
                    border: "1px solid var(--border-subtle)",
                    fontSize: "0.8rem",
                    fontWeight: 500,
                    color: "var(--text-secondary)",
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <div
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: "50%",
                      background: tool.color,
                    }}
                  />
                  {tool.name}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ============================================================
            HOW IT WORKS
            ============================================================ */}
        <section id="how-it-works" className="section-padding" style={{ background: "var(--bg-secondary)" }}>
          <div className="container-main">
            <div style={{ textAlign: "center", marginBottom: 64 }}>
              <h2
                style={{
                  fontSize: "clamp(1.8rem, 3vw, 2.5rem)",
                  fontWeight: 700,
                  letterSpacing: "-0.02em",
                  marginBottom: 16,
                }}
              >
                How it works
              </h2>
              <p style={{ color: "var(--text-secondary)", fontSize: "1.05rem", maxWidth: 500, margin: "0 auto" }}>
                Three steps to finding out if your AI spend is optimized.
              </p>
            </div>

            <div
              className="stagger-children"
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
                gap: 24,
                maxWidth: 960,
                margin: "0 auto",
              }}
            >
              {STEPS.map((step, i) => (
                <div
                  key={step.title}
                  className="glass-card"
                  style={{ padding: 32, textAlign: "center" }}
                >
                  <div
                    style={{
                      width: 56,
                      height: 56,
                      borderRadius: 14,
                      background: `${step.color}15`,
                      border: `1px solid ${step.color}30`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      margin: "0 auto 20px",
                    }}
                  >
                    <step.icon size={24} style={{ color: step.color }} />
                  </div>
                  <div
                    style={{
                      fontSize: "0.75rem",
                      fontWeight: 600,
                      color: step.color,
                      textTransform: "uppercase",
                      letterSpacing: "0.1em",
                      marginBottom: 8,
                    }}
                  >
                    Step {i + 1}
                  </div>
                  <h3
                    style={{
                      fontSize: "1.2rem",
                      fontWeight: 600,
                      marginBottom: 12,
                    }}
                  >
                    {step.title}
                  </h3>
                  <p
                    style={{
                      color: "var(--text-secondary)",
                      fontSize: "0.9rem",
                      lineHeight: 1.6,
                    }}
                  >
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ============================================================
            WHAT WE CHECK
            ============================================================ */}
        <section className="section-padding">
          <div className="container-main">
            <div style={{ textAlign: "center", marginBottom: 64 }}>
              <h2
                style={{
                  fontSize: "clamp(1.8rem, 3vw, 2.5rem)",
                  fontWeight: 700,
                  letterSpacing: "-0.02em",
                  marginBottom: 16,
                }}
              >
                What our audit checks
              </h2>
              <p style={{ color: "var(--text-secondary)", fontSize: "1.05rem", maxWidth: 550, margin: "0 auto" }}>
                Five categories of analysis, each with defensible logic and real numbers.
              </p>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                gap: 20,
                maxWidth: 1060,
                margin: "0 auto",
              }}
            >
              {[
                {
                  title: "Plan Right-Sizing",
                  desc: "Enterprise plan for a 5-person team? Team plan for 2 users? We catch plan-tier mismatches.",
                  icon: "📊",
                },
                {
                  title: "Same-Vendor Downgrades",
                  desc: "Cursor Ultra when Pro+ suffices. ChatGPT Pro when Plus covers your needs. Real savings, same vendor.",
                  icon: "⬇️",
                },
                {
                  title: "Cross-Tool Alternatives",
                  desc: "Paying $40/seat for Cursor Teams when GitHub Copilot Business at $19/seat does the job? We flag it.",
                  icon: "🔄",
                },
                {
                  title: "Redundant Tool Detection",
                  desc: "Both ChatGPT Team and Claude Team for the same use case? Pick one and save hundreds.",
                  icon: "🔍",
                },
                {
                  title: "Credex Credit Savings",
                  desc: "Already on the right plan but spending $200+/mo? Credex discounted credits save another 15-30%.",
                  icon: "💰",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="glass-card"
                  style={{ padding: 28 }}
                >
                  <div style={{ fontSize: "1.8rem", marginBottom: 16 }}>{item.icon}</div>
                  <h3 style={{ fontSize: "1.05rem", fontWeight: 600, marginBottom: 10 }}>
                    {item.title}
                  </h3>
                  <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", lineHeight: 1.6 }}>
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ============================================================
            CTA SECTION
            ============================================================ */}
        <section className="section-padding" style={{ background: "var(--bg-secondary)" }}>
          <div className="container-main" style={{ textAlign: "center" }}>
            <div
              className="glass-card-static"
              style={{
                maxWidth: 700,
                margin: "0 auto",
                padding: "64px 40px",
                borderColor: "var(--border-accent)",
                background: "linear-gradient(145deg, rgba(59, 130, 246, 0.05) 0%, rgba(16, 185, 129, 0.03) 100%)",
              }}
            >
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: 16,
                  background: "var(--gradient-cta)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 24px",
                  boxShadow: "var(--shadow-glow-blue)",
                }}
              >
                <BarChart3 size={28} color="white" />
              </div>
              <h2
                style={{
                  fontSize: "clamp(1.6rem, 3vw, 2.2rem)",
                  fontWeight: 700,
                  marginBottom: 16,
                  letterSpacing: "-0.02em",
                }}
              >
                Ready to audit your AI spend?
              </h2>
              <p
                style={{
                  color: "var(--text-secondary)",
                  fontSize: "1.05rem",
                  marginBottom: 32,
                  maxWidth: 480,
                  margin: "0 auto 32px",
                  lineHeight: 1.7,
                }}
              >
                Takes 2 minutes. No login. See your results before giving us any contact info.
              </p>
              <Link href="/audit" className="btn-primary btn-primary-large">
                Start Your Free Audit
                <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </section>

        {/* ============================================================
            FAQ
            ============================================================ */}
        <section className="section-padding" id="faq">
          <div className="container-main" style={{ maxWidth: 700 }}>
            <h2
              style={{
                fontSize: "clamp(1.8rem, 3vw, 2.5rem)",
                fontWeight: 700,
                letterSpacing: "-0.02em",
                marginBottom: 40,
                textAlign: "center",
              }}
            >
              FAQ
            </h2>

            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {FAQS.map((faq, i) => (
                <div
                  key={i}
                  className="glass-card-static"
                  style={{
                    overflow: "hidden",
                    cursor: "pointer",
                  }}
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                >
                  <div
                    style={{
                      padding: "18px 24px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <h3 style={{ fontSize: "0.95rem", fontWeight: 500 }}>
                      {faq.q}
                    </h3>
                    <ChevronDown
                      size={18}
                      style={{
                        color: "var(--text-muted)",
                        transition: "transform 0.3s",
                        transform: openFaq === i ? "rotate(180deg)" : "rotate(0deg)",
                        flexShrink: 0,
                        marginLeft: 16,
                      }}
                    />
                  </div>
                  <div
                    style={{
                      maxHeight: openFaq === i ? 200 : 0,
                      overflow: "hidden",
                      transition: "max-height 0.3s ease",
                    }}
                  >
                    <p
                      style={{
                        padding: "0 24px 18px",
                        color: "var(--text-secondary)",
                        fontSize: "0.9rem",
                        lineHeight: 1.7,
                      }}
                    >
                      {faq.a}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
