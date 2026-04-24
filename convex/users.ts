import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const current = query({
  args: {},
  returns: v.union(v.null(), v.any()),
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) {
      return null;
    }
    return await ctx.db.get(userId);
  },
});

export const updateProfile = mutation({
  args: {
    nome: v.optional(v.string()),
    name: v.optional(v.string()), // keep for compatibility
    atividade: v.optional(v.string()),
    activity: v.optional(v.string()), // keep for compatibility
    cnpj: v.optional(v.string()),
    tipo_atividade: v.optional(v.string()),
    faturamento_limite: v.optional(v.number()),
    dia_vencimento_das: v.optional(v.number()),
    dasDueDay: v.optional(v.number()), // keep for compatibility
    plano: v.optional(v.string()),
    whatsapp: v.optional(v.string()),
    onboardingCompleted: v.optional(v.boolean()),
    onboarding_step: v.optional(v.number()),
    mei_desde: v.optional(v.string()),
    pro_desde: v.optional(v.number()),
    pro_ate: v.optional(v.number()),
    ultima_msg_proativa: v.optional(v.string()),
    lembrete_das: v.optional(v.boolean()),
    resumo_semanal: v.optional(v.boolean()),
    lembrete_limite: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) {
      throw new Error("Not authenticated");
    }
    await ctx.db.patch(userId, args);
  },
});
