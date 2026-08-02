import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { supabase, BinanceUser, BinanceTransaction, BinanceConfig } from "./supabase";
import { currenciesRouter, swapsRouter } from "./swaps";
import { walletsRouter } from "./wallets";
import { TRPCError } from "@trpc/server";
import { generateTransactionId } from "./utils";

// Helper to check if user is admin
async function checkAdminAccess(email: string, password: string): Promise<BinanceUser | null> {
  const { data, error } = await supabase
    .from("User")
    .select("*")
    .eq("email", email)
    .eq("password", password)
    .eq("isAdmin", true)
    .single();

  if (error || !data) return null;
  return data as BinanceUser;
}

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
    // Admin login
    adminLogin: publicProcedure
      .input(z.object({ email: z.string().email(), password: z.string() }))
      .mutation(async ({ input }) => {
        const admin = await checkAdminAccess(input.email, input.password);
        if (!admin) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "بيانات الدخول غير صحيحة أو المستخدم ليس مسؤول",
          });
        }
        return {
          success: true,
          admin: {
            id: admin.id,
            email: admin.email,
            name: admin.name,
            isAdmin: admin.isAdmin,
          },
        };
      }),

    // User login
    login: publicProcedure
      .input(z.object({ email: z.string().email(), password: z.string() }))
      .mutation(async ({ input }) => {
        const { data, error } = await supabase
          .from("User")
          .select("*")
          .eq("email", input.email)
          .eq("password", input.password)
          .single();

        if (error || !data) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "بيانات الدخول غير صحيحة",
          });
        }

        return {
          success: true,
          user: data,
          token: "user-token",
        };
      }),
  }),

  // Users management
  users: router({
    list: publicProcedure
      .input(
        z.object({
          page: z.number().min(1).default(1),
          limit: z.number().min(1).max(100).default(20),
          search: z.string().optional(),
        })
      )
      .query(async ({ input }) => {
        const offset = (input.page - 1) * input.limit;
        let query = supabase.from("User").select("*", { count: "exact" });

        if (input.search) {
          query = query.or(`email.ilike.%${input.search}%,name.ilike.%${input.search}%`);
        }

        const { data, error, count } = await query
          .order("created_at", { ascending: false })
          .range(offset, offset + input.limit - 1);

        if (error) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: error.message });
        return {
          users: (data || []) as BinanceUser[],
          total: count || 0,
          page: input.page,
          limit: input.limit,
          pages: Math.ceil((count || 0) / input.limit),
        };
      }),

    create: publicProcedure
      .input(
        z.object({
          email: z.string().email(),
          password: z.string().min(6),
          name: z.string(),
          amount: z.number().min(0).default(0),
          isAdmin: z.boolean().default(false),
        })
      )
      .mutation(async ({ input }) => {
        const { data, error } = await supabase
          .from("User")
          .insert([
            {
              email: input.email,
              password: input.password,
              name: input.name,
              amount: input.amount,
              isAdmin: input.isAdmin,
              minimum_withdraw_amount: 0,
              trustwallet: 0,
              transactionId: "",
              trustTransactionId: null,
              isSendInTrust: false,
            },
          ])
          .select()
          .single();

        if (error) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: error.message });
        return data as BinanceUser;
      }),

    update: publicProcedure
      .input(
        z.object({
          id: z.number(),
          email: z.string().email().optional(),
          password: z.string().optional(),
          name: z.string().optional(),
          isAdmin: z.boolean().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const { id, ...updates } = input;
        const { data, error } = await supabase
          .from("User")
          .update(updates)
          .eq("id", id)
          .select()
          .single();

        if (error) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: error.message });
        return data as BinanceUser;
      }),

    updateBalance: publicProcedure
      .input(
        z.object({
          userId: z.number(),
          amount: z.number(),
          operation: z.enum(["add", "subtract"]),
        })
      )
      .mutation(async ({ input }) => {
        // Get current balance
        const { data: user, error: fetchError } = await supabase
          .from("User")
          .select("amount")
          .eq("id", input.userId)
          .single();

        if (fetchError || !user) throw new TRPCError({ code: "NOT_FOUND", message: "المستخدم غير موجود" });

        const currentBalance = (user as any).amount || 0;
        const newBalance = input.operation === "add" ? currentBalance + input.amount : currentBalance - input.amount;

        if (newBalance < 0) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "الرصيد لا يمكن أن يكون سالب" });
        }

        const { data, error } = await supabase
          .from("User")
          .update({ amount: newBalance })
          .eq("id", input.userId)
          .select()
          .single();

        if (error) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: error.message });
        return data as BinanceUser;
      }),

    delete: publicProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const { error } = await supabase.from("User").delete().eq("id", input.id);

        if (error) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: error.message });
        return { success: true };
      }),
  }),

  // Transactions management
  transactions: router({
    list: publicProcedure
      .input(
        z.object({
          page: z.number().min(1).default(1),
          limit: z.number().min(1).max(100).default(20),
          status: z.enum(["Processing", "Completed", "Failed"]).optional(),
          userId: z.number().optional(),
        })
      )
      .query(async ({ input }) => {
        const offset = (input.page - 1) * input.limit;
        let query = supabase.from("Transactions").select("*", { count: "exact" });

        if (input.status) {
          query = query.eq("status", input.status);
        }
        if (input.userId) {
          query = query.eq("userId", input.userId);
        }

        const { data, error, count } = await query
          .order("created_at", { ascending: false })
          .range(offset, offset + input.limit - 1);

        if (error) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: error.message });
        return {
          transactions: (data || []) as BinanceTransaction[],
          total: count || 0,
          page: input.page,
          limit: input.limit,
          pages: Math.ceil((count || 0) / input.limit),
        };
      }),

    updateStatus: publicProcedure
      .input(
        z.object({
          id: z.number(),
          status: z.enum(["Processing", "Completed", "Failed"]),
        })
      )
      .mutation(async ({ input }) => {
        const { data, error } = await supabase
          .from("Transactions")
          .update({ status: input.status })
          .eq("id", input.id)
          .select()
          .single();

        if (error) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: error.message });
        return data as BinanceTransaction;
      }),
  }),

  // Currencies management
  currencies: currenciesRouter,

  // Swaps management
  swaps: swapsRouter,

  // Wallets management
  wallets: walletsRouter,

  // Config management
  config: router({
    get: publicProcedure.query(async () => {
      const { data, error } = await supabase.from("config").select("*").single();

      if (error) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: error.message });
      return data as BinanceConfig;
    }),

    update: publicProcedure
      .input(
        z.object({
          withdrawalTimer: z.number().optional(),
          isTimerAvailable: z.boolean().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const { data, error } = await supabase
          .from("config")
          .update(input)
          .eq("id", 1)
          .select()
          .single();

        if (error) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: error.message });
        return data as BinanceConfig;
      }),
  }),

  // Dashboard stats
  dashboard: router({
    stats: publicProcedure.query(async () => {
      // Get users count and total balance in one query
      const { data: usersData, count: usersCount } = await supabase
        .from("User")
        .select("amount", { count: "exact" });

      const totalBalance = (usersData || []).reduce((sum, user: any) => sum + (user.amount || 0), 0);

      // Get transactions count
      const { count: transactionsCount } = await supabase
        .from("Transactions")
        .select("*", { count: "exact", head: true });

      // Get recent transactions with only needed fields
      const { data: recentTransactions } = await supabase
        .from("Transactions")
        .select("id,created_at,amount,status,userId")
        .order("created_at", { ascending: false })
        .limit(5);

      return {
        usersCount: usersCount || 0,
        transactionsCount: transactionsCount || 0,
        totalBalance,
        recentTransactions: (recentTransactions || []) as BinanceTransaction[],
      };
    }),

    // Get summary stats for quick access
    summary: publicProcedure.query(async () => {
      const [usersResult, transactionsResult] = await Promise.all([
        supabase.from("User").select("*", { count: "exact", head: true }),
        supabase.from("Transactions").select("*", { count: "exact", head: true }),
      ]);

      return {
        usersCount: usersResult.count || 0,
        transactionsCount: transactionsResult.count || 0,
      };
    }),
  }),
});

export type AppRouter = typeof appRouter;
