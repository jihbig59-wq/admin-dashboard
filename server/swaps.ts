import { z } from "zod";
import { generateTransactionId, generateWalletAddress } from "./utils";
import { supabase } from "./supabase";
import { TRPCError } from "@trpc/server";
import { publicProcedure, router } from "./_core/trpc";

export const currenciesRouter = router({
  list: publicProcedure.query(async () => {
    const { data, error } = await supabase
      .from("Currencies")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: error.message });
    return (data || []) as any[];
  }),

  create: publicProcedure
    .input(
      z.object({
        name: z.string(),
        symbol: z.string(),
        exchangeRate: z.number().min(0),
        isActive: z.boolean().default(true),
      })
    )
    .mutation(async ({ input }) => {
      const { data, error } = await supabase
        .from("Currencies")
        .insert([input])
        .select()
        .single();

      if (error) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: error.message });
      return data;
    }),

  update: publicProcedure
    .input(
      z.object({
        id: z.number(),
        exchangeRate: z.number().min(0).optional(),
        isActive: z.boolean().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const { id, ...updates } = input;
      const { data, error } = await supabase
        .from("Currencies")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: error.message });
      return data;
    }),

  delete: publicProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const { error } = await supabase.from("Currencies").delete().eq("id", input.id);

      if (error) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: error.message });
      return { success: true };
    }),
});

export const swapsRouter = router({
  list: publicProcedure
    .input(
      z.object({
        status: z.enum(["Pending", "Completed", "Failed"]).optional(),
        userId: z.number().optional(),
      })
    )
    .query(async ({ input }) => {
      let query = supabase.from("Swaps").select("*");

      if (input.status) {
        query = query.eq("status", input.status);
      }
      if (input.userId) {
        query = query.eq("userId", input.userId);
      }

      const { data, error } = await query.order("created_at", { ascending: false });

      if (error) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: error.message });
      return (data || []) as any[];
    }),

  create: publicProcedure
    .input(
      z.object({
        userId: z.number(),
        fromCurrency: z.string(),
        toCurrency: z.string(),
        fromAmount: z.number().min(0),
        toAmount: z.number().min(0),
        exchangeRate: z.number().min(0),
      })
    )
    .mutation(async ({ input }) => {
      const { data, error } = await supabase
        .from("Swaps")
        .insert([{ ...input, status: "Pending" }])
        .select()
        .single();

      if (error) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: error.message });
      return data;
    }),

  updateStatus: publicProcedure
    .input(
      z.object({
        id: z.number(),
        status: z.enum(["Pending", "Completed", "Failed"]),
        txHash: z.string().optional(),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const { id, ...updates } = input;
      const { data, error } = await supabase
        .from("Swaps")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: error.message });
      return data;
    }),
});
