import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LogOut, Zap, TrendingUp, Wallet } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

interface UserData {
  id: number;
  email: string;
  name: string;
}

export default function UserDashboard() {
  const [, navigate] = useLocation();
  const [user, setUser] = useState<UserData | null>(null);
  const [wallets, setWallets] = useState<any[]>([]);
  const logoutMutation = trpc.auth.logout.useMutation();

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (!userData) {
      navigate("/user/login");
      return;
    }
    const parsedUser = JSON.parse(userData);
    setUser(parsedUser);
    
    // Fetch wallets
    if (parsedUser.id) {
      fetchWallets(parsedUser.id);
    }
  }, [navigate]);

  const fetchWallets = async (userId: number) => {
    try {
      // This would call the wallets API
      // For now, we'll show placeholder data
      setWallets([
        { currency: "BTC", balance: 0.5, symbol: "₿" },
        { currency: "TRX", balance: 1000, symbol: "Ⓣ" },
        { currency: "ETH", balance: 2.5, symbol: "Ξ" },
        { currency: "USDT", balance: 5000, symbol: "$" },
        { currency: "BNB", balance: 10, symbol: "⬡" },
      ]);
    } catch (error) {
      toast.error("فشل تحميل المحافظ");
    }
  };

  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync();
      localStorage.removeItem("user");
      localStorage.removeItem("userToken");
      navigate("/user/login");
    } catch (error) {
      toast.error("فشل تسجيل الخروج");
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Binance</h1>
            <p className="text-sm text-gray-600">مرحباً {user.name}</p>
          </div>
          <Button
            variant="destructive"
            onClick={handleLogout}
            disabled={logoutMutation.isPending}
          >
            <LogOut className="mr-2 h-4 w-4" />
            تسجيل خروج
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Wallets Section */}
        <div className="mb-8">
          <h2 className="text-xl font-bold mb-4">محافظي</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {wallets.map((wallet) => (
              <Card key={wallet.currency}>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">{wallet.currency}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{wallet.balance}</div>
                  <p className="text-xs text-gray-600 mt-1">{wallet.symbol}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => navigate("/user/swap")}>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Zap className="h-5 w-5 text-yellow-500" />
                مبادلة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">قم بمبادلة العملات</p>
            </CardContent>
          </Card>

          <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => navigate("/user/transactions")}>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-green-500" />
                المعاملات
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">عرض سجل المعاملات</p>
            </CardContent>
          </Card>

          <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => navigate("/user/wallets")}>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Wallet className="h-5 w-5 text-blue-500" />
                المحافظ
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">إدارة محافظك</p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
