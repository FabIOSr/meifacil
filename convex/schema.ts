import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

export default defineSchema({
  ...authTables,
  users: defineTable({
    // Auth fields
    name: v.optional(v.string()),
    image: v.optional(v.string()),
    email: v.optional(v.string()),
    emailVerificationTime: v.optional(v.number()),
    phone: v.optional(v.string()),
    phoneVerificationTime: v.optional(v.number()),
    isAnonymous: v.optional(v.boolean()),
    // Profile fields (matching Supabase structure)
    nome: v.optional(v.string()),
    cnpj: v.optional(v.string()),
    atividade: v.optional(v.string()),
    tipo_atividade: v.optional(v.string()),
    faturamento_limite: v.optional(v.number()),
    dia_vencimento_das: v.optional(v.number()),
    plano: v.optional(v.string()),
    whatsapp: v.optional(v.string()),
    onboardingCompleted: v.optional(v.boolean()),
    onboarding_step: v.optional(v.number()),
    mei_desde: v.optional(v.string()), // Added for profile
    pro_desde: v.optional(v.number()), // timestamp
    pro_ate: v.optional(v.number()),   // timestamp
    ultima_msg_proativa: v.optional(v.string()), // date string

    // Notification settings
    lembrete_das: v.optional(v.boolean()),
    resumo_semanal: v.optional(v.boolean()),
    lembrete_limite: v.optional(v.boolean()),

    // Temporary fields for migration/compatibility
    activity: v.optional(v.string()),
    dasDueDay: v.optional(v.number()),
    plan: v.optional(v.string()),
  })
    .index("email", ["email"])
    .index("phone", ["phone"]),

  transacoes: defineTable({
    user_id: v.id("users"),
    valor: v.number(),
    tipo: v.union(v.literal("entrada"), v.literal("saida")),
    categoria: v.optional(v.string()),
    descricao: v.optional(v.string()),
    origem: v.optional(v.union(v.literal("whatsapp"), v.literal("dashboard"))),
    data: v.string(), // ISO date string
  }).index("by_user_id", ["user_id"]),

  configuracoes: defineTable({
    user_id: v.id("users"),
    lembrete_das: v.boolean(),
    lembrete_limite: v.boolean(),
    percentual_alerta: v.number(),
    resumo_semanal: v.boolean(),
  }).index("by_user_id", ["user_id"]),

  pagamentos: defineTable({
    user_id: v.id("users"),
    order_id: v.optional(v.string()),
    plano: v.optional(v.string()),
    valor: v.optional(v.number()),
    status: v.optional(v.string()),
    metodo: v.optional(v.string()),
    paid_at: v.optional(v.number()), // timestamp
  }).index("by_user_id", ["user_id"]),
});
