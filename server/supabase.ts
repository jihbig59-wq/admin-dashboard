import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://qwmdvzmgheztbuavlxaf.supabase.co";
const supabaseAnonKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF3bWR2em1naGV6dGJ1YXZseGFmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDg0MTQ5MzQsImV4cCI6MjA2Mzk5MDkzNH0.zkk_9EMcY6xnKkR4Uzeii6LPtnQzPiBahi66hpo3RGg";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Types for Supabase tables
export interface BinanceUser {
  id: number;
  created_at: string;
  email: string;
  password: string;
  name: string;
  isAdmin: boolean;
  amount: number;
  minimum_withdraw_amount: number;
  trustwallet: number;
  depositNotification: unknown;
  transactionId: string;
  trustTransactionId: string | null;
  isSendInTrust: boolean;
}

export interface BinanceTransaction {
  created_at: string;
  transactionId: string;
  amount: number;
  address: string;
  selectedNetwork: string;
  networkFee: number;
  wallet: string;
  status: "Processing" | "Completed" | "Failed";
  userId: number;
  sendFromBinance: boolean;
  id: number;
  txId: string;
  isShowInTrust: boolean;
}

export interface BinanceConfig {
  id: number;
  created_at: string;
  withdrawalTimer: number;
  isTimerAvailable: boolean;
}

export interface Currency {
  id: number;
  created_at: string;
  name: string; // BTC, TRON, BNB, etc
  symbol: string; // BTC, TRX, BNB
  exchangeRate: number; // Rate to USD
  isActive: boolean;
}

export interface Swap {
  id: number;
  created_at: string;
  userId: number;
  fromCurrency: string; // Source currency symbol
  toCurrency: string; // Target currency symbol
  fromAmount: number;
  toAmount: number;
  exchangeRate: number;
  status: "Pending" | "Completed" | "Failed";
  txHash?: string;
  notes?: string;
}
