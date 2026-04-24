import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const list = query({
  args: {
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) {
      return [];
    }
    const transactions = await ctx.db
      .query("transacoes")
      .withIndex("by_user_id", (q) => q.eq("user_id", userId))
      .order("desc")
      .take(args.limit ?? 100);
    return transactions;
  },
});

export const create = mutation({
  args: {
    valor: v.number(),
    tipo: v.union(v.literal("entrada"), v.literal("saida")),
    categoria: v.optional(v.string()),
    descricao: v.optional(v.string()),
    origem: v.optional(v.union(v.literal("whatsapp"), v.literal("dashboard"))),
    data: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) {
      throw new Error("Not authenticated");
    }
    await ctx.db.insert("transacoes", {
      user_id: userId,
      ...args,
    });
  },
});

export const remove = mutation({
  args: { id: v.id("transacoes") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) {
      throw new Error("Not authenticated");
    }
    const transaction = await ctx.db.get(args.id);
    if (!transaction || transaction.user_id !== userId) {
      throw new Error("Unauthorized");
    }
    await ctx.db.delete(args.id);
  },
});

export const update = mutation({
  args: {
    id: v.id("transacoes"),
    valor: v.optional(v.number()),
    tipo: v.optional(v.union(v.literal("entrada"), v.literal("saida"))),
    categoria: v.optional(v.string()),
    descricao: v.optional(v.string()),
    data: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) {
      throw new Error("Not authenticated");
    }
    const { id, ...updates } = args;
    const transaction = await ctx.db.get(id);
    if (!transaction || transaction.user_id !== userId) {
      throw new Error("Unauthorized");
    }
    await ctx.db.patch(id, updates);
  },
});
