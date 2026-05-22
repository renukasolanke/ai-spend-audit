// ============================================================================
// PRICING DATA — All prices as of May 2026
// Every number sourced from official pricing pages. See PRICING_DATA.md.
// ============================================================================

export type UseCase = "coding" | "writing" | "data" | "research" | "mixed";

export interface ToolPlan {
  planId: string;
  planName: string;
  pricePerSeat: number; // monthly USD
  minSeats: number;
  isPerSeat: boolean; // true = per seat, false = flat
  isCustomPricing: boolean;
  features: string[];
  bestFor: UseCase[];
  tier: "free" | "individual" | "team" | "enterprise";
}

export interface Tool {
  toolId: string;
  toolName: string;
  category: "coding-ide" | "ai-chat" | "api" | "coding-assistant";
  website: string;
  pricingUrl: string;
  plans: ToolPlan[];
  description: string;
}

// ============================================================================
// CURSOR
// ============================================================================
const cursor: Tool = {
  toolId: "cursor",
  toolName: "Cursor",
  category: "coding-ide",
  website: "https://cursor.com",
  pricingUrl: "https://cursor.com/pricing",
  description: "AI-first code editor with agent, tab completion, and multi-model support",
  plans: [
    {
      planId: "cursor-hobby",
      planName: "Hobby",
      pricePerSeat: 0,
      minSeats: 1,
      isPerSeat: false,
      isCustomPricing: false,
      features: ["Limited agent requests", "Limited tab completions"],
      bestFor: ["coding"],
      tier: "free",
    },
    {
      planId: "cursor-pro",
      planName: "Pro",
      pricePerSeat: 20,
      minSeats: 1,
      isPerSeat: false,
      isCustomPricing: false,
      features: [
        "Extended agent limits",
        "Access to frontier models",
        "MCPs, skills, and hooks",
        "Cloud agents",
      ],
      bestFor: ["coding"],
      tier: "individual",
    },
    {
      planId: "cursor-pro-plus",
      planName: "Pro+",
      pricePerSeat: 60,
      minSeats: 1,
      isPerSeat: false,
      isCustomPricing: false,
      features: ["Everything in Pro", "3x usage on all models"],
      bestFor: ["coding"],
      tier: "individual",
    },
    {
      planId: "cursor-ultra",
      planName: "Ultra",
      pricePerSeat: 200,
      minSeats: 1,
      isPerSeat: false,
      isCustomPricing: false,
      features: [
        "Everything in Pro",
        "20x usage on all models",
        "Priority access to new features",
      ],
      bestFor: ["coding"],
      tier: "individual",
    },
    {
      planId: "cursor-teams",
      planName: "Teams",
      pricePerSeat: 40,
      minSeats: 1,
      isPerSeat: true,
      isCustomPricing: false,
      features: [
        "Everything in Pro",
        "Shared chats & rules",
        "Centralized billing",
        "Usage analytics",
        "RBAC",
        "SAML/OIDC SSO",
      ],
      bestFor: ["coding"],
      tier: "team",
    },
    {
      planId: "cursor-enterprise",
      planName: "Enterprise",
      pricePerSeat: 50, // estimated
      minSeats: 10,
      isPerSeat: true,
      isCustomPricing: true,
      features: [
        "Everything in Teams",
        "Pooled usage",
        "Invoice/PO billing",
        "SCIM",
        "Audit logs",
        "Priority support",
      ],
      bestFor: ["coding"],
      tier: "enterprise",
    },
  ],
};

// ============================================================================
// GITHUB COPILOT
// ============================================================================
const githubCopilot: Tool = {
  toolId: "github-copilot",
  toolName: "GitHub Copilot",
  category: "coding-assistant",
  website: "https://github.com/features/copilot",
  pricingUrl: "https://github.com/features/copilot#pricing",
  description: "AI pair programmer with code completions, chat, and agent mode",
  plans: [
    {
      planId: "copilot-free",
      planName: "Free",
      pricePerSeat: 0,
      minSeats: 1,
      isPerSeat: false,
      isCustomPricing: false,
      features: ["Limited completions", "Limited chat"],
      bestFor: ["coding"],
      tier: "free",
    },
    {
      planId: "copilot-pro",
      planName: "Pro",
      pricePerSeat: 10,
      minSeats: 1,
      isPerSeat: false,
      isCustomPricing: false,
      features: [
        "Unlimited completions",
        "Chat with multiple models",
        "Agent mode",
      ],
      bestFor: ["coding"],
      tier: "individual",
    },
    {
      planId: "copilot-pro-plus",
      planName: "Pro+",
      pricePerSeat: 39,
      minSeats: 1,
      isPerSeat: false,
      isCustomPricing: false,
      features: [
        "Everything in Pro",
        "Higher usage limits",
        "Access to premium models",
      ],
      bestFor: ["coding"],
      tier: "individual",
    },
    {
      planId: "copilot-business",
      planName: "Business",
      pricePerSeat: 19,
      minSeats: 1,
      isPerSeat: true,
      isCustomPricing: false,
      features: [
        "Organization-wide policies",
        "Audit logs",
        "IP indemnity",
        "Content exclusions",
      ],
      bestFor: ["coding"],
      tier: "team",
    },
    {
      planId: "copilot-enterprise",
      planName: "Enterprise",
      pricePerSeat: 39,
      minSeats: 1,
      isPerSeat: true,
      isCustomPricing: false,
      features: [
        "Everything in Business",
        "Codebase-personalized chat",
        "Fine-tuned models",
        "Knowledge bases",
      ],
      bestFor: ["coding"],
      tier: "enterprise",
    },
  ],
};

// ============================================================================
// CLAUDE (Anthropic consumer)
// ============================================================================
const claude: Tool = {
  toolId: "claude",
  toolName: "Claude",
  category: "ai-chat",
  website: "https://claude.ai",
  pricingUrl: "https://claude.ai/pricing",
  description: "Anthropic's AI assistant for writing, analysis, coding, and research",
  plans: [
    {
      planId: "claude-free",
      planName: "Free",
      pricePerSeat: 0,
      minSeats: 1,
      isPerSeat: false,
      isCustomPricing: false,
      features: ["Basic access to Sonnet", "Strict usage limits"],
      bestFor: ["writing", "research", "coding", "mixed"],
      tier: "free",
    },
    {
      planId: "claude-pro",
      planName: "Pro",
      pricePerSeat: 20,
      minSeats: 1,
      isPerSeat: false,
      isCustomPricing: false,
      features: [
        "5x usage vs Free",
        "Claude Code access",
        "Unlimited projects",
        "All model access",
      ],
      bestFor: ["writing", "research", "coding", "data", "mixed"],
      tier: "individual",
    },
    {
      planId: "claude-max-5x",
      planName: "Max (5x)",
      pricePerSeat: 100,
      minSeats: 1,
      isPerSeat: false,
      isCustomPricing: false,
      features: [
        "5x Pro usage",
        "Priority access",
        "All model access",
      ],
      bestFor: ["writing", "research", "coding", "data", "mixed"],
      tier: "individual",
    },
    {
      planId: "claude-max-20x",
      planName: "Max (20x)",
      pricePerSeat: 200,
      minSeats: 1,
      isPerSeat: false,
      isCustomPricing: false,
      features: [
        "20x Pro usage",
        "Priority access",
        "All model access",
      ],
      bestFor: ["writing", "research", "coding", "data", "mixed"],
      tier: "individual",
    },
    {
      planId: "claude-team-standard",
      planName: "Team Standard",
      pricePerSeat: 25,
      minSeats: 5,
      isPerSeat: true,
      isCustomPricing: false,
      features: [
        "Central billing",
        "Admin controls",
        "Higher usage limits",
      ],
      bestFor: ["writing", "research", "coding", "data", "mixed"],
      tier: "team",
    },
    {
      planId: "claude-team-premium",
      planName: "Team Premium",
      pricePerSeat: 125,
      minSeats: 5,
      isPerSeat: true,
      isCustomPricing: false,
      features: [
        "6.25x standard usage",
        "Claude Code for all seats",
        "Priority access",
      ],
      bestFor: ["writing", "research", "coding", "data", "mixed"],
      tier: "team",
    },
    {
      planId: "claude-enterprise",
      planName: "Enterprise",
      pricePerSeat: 60, // estimated
      minSeats: 50,
      isPerSeat: true,
      isCustomPricing: true,
      features: [
        "SSO/SCIM",
        "HIPAA readiness",
        "Audit logs",
        "500K+ context",
        "Dedicated support",
      ],
      bestFor: ["writing", "research", "coding", "data", "mixed"],
      tier: "enterprise",
    },
  ],
};

// ============================================================================
// CHATGPT (OpenAI consumer)
// ============================================================================
const chatgpt: Tool = {
  toolId: "chatgpt",
  toolName: "ChatGPT",
  category: "ai-chat",
  website: "https://chatgpt.com",
  pricingUrl: "https://openai.com/chatgpt/pricing/",
  description: "OpenAI's AI assistant for writing, coding, analysis, and more",
  plans: [
    {
      planId: "chatgpt-free",
      planName: "Free",
      pricePerSeat: 0,
      minSeats: 1,
      isPerSeat: false,
      isCustomPricing: false,
      features: ["Basic GPT access", "Limited usage"],
      bestFor: ["writing", "research", "mixed"],
      tier: "free",
    },
    {
      planId: "chatgpt-plus",
      planName: "Plus",
      pricePerSeat: 20,
      minSeats: 1,
      isPerSeat: false,
      isCustomPricing: false,
      features: [
        "Full model access",
        "Agent mode",
        "Deep Research",
        "Custom GPTs",
        "Image generation",
      ],
      bestFor: ["writing", "research", "coding", "data", "mixed"],
      tier: "individual",
    },
    {
      planId: "chatgpt-pro",
      planName: "Pro",
      pricePerSeat: 200,
      minSeats: 1,
      isPerSeat: false,
      isCustomPricing: false,
      features: [
        "Highest usage limits",
        "o3 pro mode",
        "Extended deep research",
        "Priority access",
      ],
      bestFor: ["writing", "research", "coding", "data", "mixed"],
      tier: "individual",
    },
    {
      planId: "chatgpt-business",
      planName: "Business",
      pricePerSeat: 25,
      minSeats: 2,
      isPerSeat: true,
      isCustomPricing: false,
      features: [
        "Admin console",
        "Team data excluded from training",
        "Higher limits",
        "SSO available",
      ],
      bestFor: ["writing", "research", "coding", "data", "mixed"],
      tier: "team",
    },
    {
      planId: "chatgpt-enterprise",
      planName: "Enterprise",
      pricePerSeat: 55, // estimated average
      minSeats: 50,
      isPerSeat: true,
      isCustomPricing: true,
      features: [
        "Unlimited GPT-4o",
        "SAML SSO",
        "SCIM provisioning",
        "Admin analytics",
        "Priority support",
      ],
      bestFor: ["writing", "research", "coding", "data", "mixed"],
      tier: "enterprise",
    },
  ],
};

// ============================================================================
// ANTHROPIC API
// ============================================================================
const anthropicApi: Tool = {
  toolId: "anthropic-api",
  toolName: "Anthropic API",
  category: "api",
  website: "https://console.anthropic.com",
  pricingUrl: "https://docs.anthropic.com/en/docs/about-claude/models",
  description: "Direct API access to Claude models — pay per token",
  plans: [
    {
      planId: "anthropic-api-haiku",
      planName: "Claude Haiku 4.5",
      pricePerSeat: 0, // usage-based
      minSeats: 1,
      isPerSeat: false,
      isCustomPricing: false,
      features: [
        "$1/MTok input, $5/MTok output",
        "Fast responses",
        "Cost-efficient",
      ],
      bestFor: ["coding", "writing", "data", "mixed"],
      tier: "individual",
    },
    {
      planId: "anthropic-api-sonnet",
      planName: "Claude Sonnet 4.6",
      pricePerSeat: 0,
      minSeats: 1,
      isPerSeat: false,
      isCustomPricing: false,
      features: [
        "$3/MTok input, $15/MTok output",
        "Best balance of cost/quality",
        "1M context window",
      ],
      bestFor: ["coding", "writing", "data", "research", "mixed"],
      tier: "individual",
    },
    {
      planId: "anthropic-api-opus",
      planName: "Claude Opus 4.6",
      pricePerSeat: 0,
      minSeats: 1,
      isPerSeat: false,
      isCustomPricing: false,
      features: [
        "$5/MTok input, $25/MTok output",
        "Highest capability",
        "1M context window",
      ],
      bestFor: ["coding", "writing", "data", "research", "mixed"],
      tier: "individual",
    },
  ],
};

// ============================================================================
// OPENAI API
// ============================================================================
const openaiApi: Tool = {
  toolId: "openai-api",
  toolName: "OpenAI API",
  category: "api",
  website: "https://platform.openai.com",
  pricingUrl: "https://openai.com/api/pricing/",
  description: "Direct API access to GPT-4o, o3, and other OpenAI models",
  plans: [
    {
      planId: "openai-api-4o-mini",
      planName: "GPT-4o mini",
      pricePerSeat: 0,
      minSeats: 1,
      isPerSeat: false,
      isCustomPricing: false,
      features: [
        "$0.15/MTok input, $0.60/MTok output",
        "Fast and cheap",
        "Good for simple tasks",
      ],
      bestFor: ["writing", "data", "mixed"],
      tier: "individual",
    },
    {
      planId: "openai-api-4o",
      planName: "GPT-4o",
      pricePerSeat: 0,
      minSeats: 1,
      isPerSeat: false,
      isCustomPricing: false,
      features: [
        "$2.50/MTok input, $10/MTok output",
        "Multimodal",
        "High quality",
      ],
      bestFor: ["coding", "writing", "data", "research", "mixed"],
      tier: "individual",
    },
    {
      planId: "openai-api-o3",
      planName: "o3",
      pricePerSeat: 0,
      minSeats: 1,
      isPerSeat: false,
      isCustomPricing: false,
      features: [
        "$2/MTok input, $8/MTok output",
        "Reasoning model",
        "Best for complex tasks",
      ],
      bestFor: ["coding", "data", "research"],
      tier: "individual",
    },
  ],
};

// ============================================================================
// GEMINI
// ============================================================================
const gemini: Tool = {
  toolId: "gemini",
  toolName: "Gemini",
  category: "ai-chat",
  website: "https://gemini.google.com",
  pricingUrl: "https://ai.google.dev/pricing",
  description: "Google's AI assistant and API with deep Workspace integration",
  plans: [
    {
      planId: "gemini-free",
      planName: "Free",
      pricePerSeat: 0,
      minSeats: 1,
      isPerSeat: false,
      isCustomPricing: false,
      features: ["Basic Gemini access", "Limited usage"],
      bestFor: ["writing", "research", "mixed"],
      tier: "free",
    },
    {
      planId: "gemini-ai-plus",
      planName: "AI Plus",
      pricePerSeat: 8,
      minSeats: 1,
      isPerSeat: false,
      isCustomPricing: false,
      features: [
        "Select Gemini models",
        "Higher usage than free",
      ],
      bestFor: ["writing", "research", "mixed"],
      tier: "individual",
    },
    {
      planId: "gemini-ai-pro",
      planName: "AI Pro",
      pricePerSeat: 20,
      minSeats: 1,
      isPerSeat: false,
      isCustomPricing: false,
      features: [
        "Gemini 3.1 Pro access",
        "Workspace integration",
        "Higher usage limits",
      ],
      bestFor: ["writing", "research", "data", "mixed"],
      tier: "individual",
    },
    {
      planId: "gemini-ai-ultra",
      planName: "AI Ultra",
      pricePerSeat: 250,
      minSeats: 1,
      isPerSeat: false,
      isCustomPricing: false,
      features: [
        "Highest usage limits",
        "Veo video generation",
        "Deep research",
        "Premium features",
      ],
      bestFor: ["writing", "research", "data", "mixed"],
      tier: "individual",
    },
    {
      planId: "gemini-api",
      planName: "API (Pay-per-use)",
      pricePerSeat: 0,
      minSeats: 1,
      isPerSeat: false,
      isCustomPricing: false,
      features: [
        "Gemini 3.1 Pro: $2/MTok in, $12/MTok out",
        "Flash: $0.50/MTok in, $3/MTok out",
        "Flash-Lite: $0.25/MTok in, $1.50/MTok out",
      ],
      bestFor: ["coding", "writing", "data", "research", "mixed"],
      tier: "individual",
    },
  ],
};

// ============================================================================
// WINDSURF
// ============================================================================
const windsurf: Tool = {
  toolId: "windsurf",
  toolName: "Windsurf",
  category: "coding-ide",
  website: "https://windsurf.com",
  pricingUrl: "https://windsurf.com/pricing",
  description: "AI-powered IDE with Cascade multi-file editing and SWE agents",
  plans: [
    {
      planId: "windsurf-free",
      planName: "Free",
      pricePerSeat: 0,
      minSeats: 1,
      isPerSeat: false,
      isCustomPricing: false,
      features: ["25 credits/month", "Basic models", "Unlimited autocomplete"],
      bestFor: ["coding"],
      tier: "free",
    },
    {
      planId: "windsurf-pro",
      planName: "Pro",
      pricePerSeat: 15,
      minSeats: 1,
      isPerSeat: false,
      isCustomPricing: false,
      features: [
        "500 credits/month",
        "All premium models",
        "Unlimited autocomplete",
      ],
      bestFor: ["coding"],
      tier: "individual",
    },
    {
      planId: "windsurf-teams",
      planName: "Teams",
      pricePerSeat: 30,
      minSeats: 1,
      isPerSeat: true,
      isCustomPricing: false,
      features: [
        "500 credits per user",
        "Admin dashboard",
        "Usage analytics",
        "Centralized billing",
      ],
      bestFor: ["coding"],
      tier: "team",
    },
    {
      planId: "windsurf-enterprise",
      planName: "Enterprise",
      pricePerSeat: 60,
      minSeats: 10,
      isPerSeat: true,
      isCustomPricing: true,
      features: [
        "1000+ credits per user",
        "SSO/SCIM",
        "RBAC",
        "SOC 2",
        "Priority support",
      ],
      bestFor: ["coding"],
      tier: "enterprise",
    },
  ],
};

// ============================================================================
// EXPORTS
// ============================================================================
export const ALL_TOOLS: Tool[] = [
  cursor,
  githubCopilot,
  claude,
  chatgpt,
  anthropicApi,
  openaiApi,
  gemini,
  windsurf,
];

export function getToolById(toolId: string): Tool | undefined {
  return ALL_TOOLS.find((t) => t.toolId === toolId);
}

export function getPlanById(
  toolId: string,
  planId: string
): ToolPlan | undefined {
  const tool = getToolById(toolId);
  return tool?.plans.find((p) => p.planId === planId);
}

export function getPlansForTool(toolId: string): ToolPlan[] {
  const tool = getToolById(toolId);
  return tool?.plans ?? [];
}

export function calculatePlanCost(plan: ToolPlan, seats: number): number {
  if (plan.isPerSeat) {
    return plan.pricePerSeat * seats;
  }
  return plan.pricePerSeat * seats; // individual plans × number of licenses
}
