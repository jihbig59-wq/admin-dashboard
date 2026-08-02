import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeftRight } from "lucide-react";
import { toast } from "sonner";

const CURRENCIES = [
  { symbol: "BTC", name: "Bitcoin", balance: 0.5 },
  { symbol: "TRX", name: "Tron", balance: 1000 },
  { symbol: "ETH", name: "Ethereum", balance: 2.5 },
  { symbol: "USDT", name: "Tether", balance: 5000 },
  { symbol: "BNB", name: "Binance Coin", balance: 10 },
];

const EXCHANGE_RATES: Record<string, Record<string, number>> = {
  BTC: { TRX: 50000, ETH: 15, USDT: 40000, BNB: 3000 },
  TRX: { BTC: 0.00002, ETH: 0.0003, USDT: 0.8, BNB: 0.06 },
  ETH: { BTC: 0.067, TRX: 3333, USDT: 2667, BNB: 200 },
  USDT: { BTC: 0.000025, TRX: 1.25, ETH: 0.000375, BNB: 0.075 },
  BNB: { BTC: 0.00033, TRX: 16.67, ETH: 0.005, USDT: 13.33 },
};

export default function UserSwap() {
  const [, navigate] = useLocation();
  const [fromCurrency, setFromCurrency] = useState("BTC");
  const [toCurrency, setToCurrency] = useState("TRX");
  const [fromAmount, setFromAmount] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const fromCurr = CURRENCIES.find((c) => c.symbol === fromCurrency);
  const toCurr = CURRENCIES.find((c) => c.symbol === toCurrency);
  const rate = EXCHANGE_RATES[fromCurrency]?.[toCurrency] || 1;
  const toAmount = fromAmount ? (parseFloat(fromAmount) * rate).toFixed(8) : "0";

  const handleSwap = async () => {
    if (!fromAmount || parseFloat(fromAmount) <= 0) {
      toast.error("يرجى إدخال مبلغ صحيح");
      return;
    }

    if (parseFloat(fromAmount) > (fromCurr?.balance || 0)) {
      toast.error("رصيد غير كافي");
      return;
    }

    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));
      toast.success("تمت المبادلة بنجاح!");
      setFromAmount("");
      // In real app, would refresh wallets here
    } catch (error) {
      toast.error("فشلت المبادلة");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Button variant="ghost" onClick={() => navigate("/user/dashboard")}>
            ← العودة
          </Button>
          <h1 className="text-3xl font-bold mt-4">مبادلة العملات</h1>
        </div>

        {/* Swap Card */}
        <Card>
          <CardHeader>
            <CardTitle>قم بمبادلة عملاتك</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* From Currency */}
            <div>
              <Label>من العملة</Label>
              <Select value={fromCurrency} onValueChange={setFromCurrency}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CURRENCIES.map((curr) => (
                    <SelectItem key={curr.symbol} value={curr.symbol}>
                      {curr.symbol} - {curr.name} (الرصيد: {curr.balance})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="mt-2">
                <Label className="text-xs text-gray-600">المبلغ</Label>
                <Input
                  type="number"
                  placeholder="0.00"
                  value={fromAmount}
                  onChange={(e) => setFromAmount(e.target.value)}
                  step="0.00000001"
                  disabled={isLoading}
                />
                <p className="text-xs text-gray-500 mt-1">
                  الرصيد المتاح: {fromCurr?.balance} {fromCurrency}
                </p>
              </div>
            </div>

            {/* Swap Button */}
            <div className="flex justify-center">
              <Button
                variant="outline"
                size="icon"
                onClick={() => {
                  setFromCurrency(toCurrency);
                  setToCurrency(fromCurrency);
                }}
              >
                <ArrowLeftRight className="h-4 w-4" />
              </Button>
            </div>

            {/* To Currency */}
            <div>
              <Label>إلى العملة</Label>
              <Select value={toCurrency} onValueChange={setToCurrency}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CURRENCIES.filter((c) => c.symbol !== fromCurrency).map((curr) => (
                    <SelectItem key={curr.symbol} value={curr.symbol}>
                      {curr.symbol} - {curr.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="mt-2">
                <Label className="text-xs text-gray-600">المبلغ المستقبل</Label>
                <Input
                  type="text"
                  value={toAmount}
                  readOnly
                  className="bg-gray-50"
                />
                <p className="text-xs text-gray-500 mt-1">
                  سعر الصرف: 1 {fromCurrency} = {rate.toFixed(8)} {toCurrency}
                </p>
              </div>
            </div>

            {/* Summary */}
            {fromAmount && (
              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-sm text-gray-700">
                  ستتلقى <span className="font-bold text-blue-600">{toAmount}</span> {toCurrency}
                </p>
              </div>
            )}

            {/* Submit Button */}
            <Button
              onClick={handleSwap}
              disabled={isLoading || !fromAmount || parseFloat(fromAmount) <= 0}
              className="w-full"
              size="lg"
            >
              {isLoading ? "جاري المعالجة..." : "تأكيد المبادلة"}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
