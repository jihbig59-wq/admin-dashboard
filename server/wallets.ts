import { z } from "zod";
import { supabase } from "./supabase";
import { TRPCError } from "@trpc/server";
import { publicProcedure, router } from "./_core/trpc";

export const walletsRouter = router({
  // Get all wallets for a user
  getByUser: publicProcedure
    .input(z.object({ userId: z.number() }))
    .query(async ({ input }) => {
      const { data, error } = await supabase
        .from("Wallets")
        .select("*")
        .eq("userId", input.userId);

      if (error) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: error.message });
      return (data || []) as any[];
    }),

  // Get wallet balance for specific currency
  getBalance: publicProcedure
    .input(z.object({ userId: z.number(), currency: z.string() }))
    .query(async ({ input }) => {
      const { data, error } = await supabase
        .from("Wallets")
        .select("balance")
        .eq("userId", input.userId)
        .eq("currency", input.currency)
        .single();

      if (error && error.code !== "PGRST116") {
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: error.message });
      }
      return data?.balance || 0;
    }),

  // Add balance to wallet
  addBalance: publicProcedure
    .input(z.object({ userId: z.number(), currency: z.string(), amount: z.number().min(0) }))
    .mutation(async ({ input }) => {
      // First, try to get existing wallet
      const { data: existing } = await supabase
        .from("Wallets")
        .select("balance")
        .eq("userId", input.userId)
        .eq("currency", input.currency)
        .single();

      if (existing) {
        // Update existing wallet
        const { data, error } = await supabase
          .from("Wallets")
          .update({ balance: existing.balance + input.amount })
          .eq("userId", input.userId)
          .eq("currency", input.currency)
          .select()
          .single();

        if (error) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: error.message });
        return data;
      } else {
        // Create new wallet
        const { data, error } = await supabase
          .from("Wallets")
          .insert([{ userId: input.userId, currency: input.currency, balance: input.amount }])
          .select()
          .single();

        if (error) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: error.message });
        return data;
      }
    }),

  // Subtract balance from wallet
  subtractBalance: publicProcedure
    .input(z.object({ userId: z.number(), currency: z.string(), amount: z.number().min(0) }))
    .mutation(async ({ input }) => {
      const { data: existing } = await supabase
        .from("Wallets")
        .select("balance")
        .eq("userId", input.userId)
        .eq("currency", input.currency)
        .single();

      if (!existing || existing.balance < input.amount) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "رصيد غير كافي" });
      }

      const { data, error } = await supabase
        .from("Wallets")
        .update({ balance: existing.balance - input.amount })
        .eq("userId", input.userId)
        .eq("currency", input.currency)
        .select()
        .single();

      if (error) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: error.message });
      return data;
    }),

  // Set balance directly
  setBalance: publicProcedure
    .input(z.object({ userId: z.number(), currency: z.string(), balance: z.number().min(0) }))
    .mutation(async ({ input }) => {
      const { data: existing } = await supabase
        .from("Wallets")
        .select("id")
        .eq("userId", input.userId)
        .eq("currency", input.currency)
        .single();

      if (existing) {
        const { data, error } = await supabase
          .from("Wallets")
          .update({ balance: input.balance })
          .eq("userId", input.userId)
          .eq("currency", input.currency)
          .select()
          .single();

        if (error) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: error.message });
        return data;
      } else {
        const { data, error } = await supabase
          .from("Wallets")
          .insert([{ userId: input.userId, currency: input.currency, balance: input.balance }])
          .select()
          .single();

        if (error) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: error.message });
        return data;
      }
    }),
});
