import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const send = mutation({
  args: {
    body: v.string(),
    user: v.string(),
    image: v.optional(v.string()),
  },

  handler: async (ctx, args) => {
    await ctx.db.insert("messages", {
      body: args.body,
      user: args.user,
      image: args.image,
      createdAt: Date.now(),
    });
  },
});

export const update = mutation({
  args: {
    id: v.id("messages"),
    body: v.string(),
  },

  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, {
      body: args.body,
    });
  },
});

export const list = query({
  handler: async (ctx) => {
    return await ctx.db.query("messages").collect();
  },
});