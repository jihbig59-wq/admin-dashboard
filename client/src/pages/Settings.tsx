import { useState, useEffect } from "react";
import AdminLayout from "@/components/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

export default function Settings() {
  const [withdrawalTimer, setWithdrawalTimer] = useState("");
  const [isTimerAvailable, setIsTimerAvailable] = useState(false);

  const { data: config, isLoading } = trpc.config.get.useQuery();
  const updateMutation = trpc.config.update.useMutation();

  useEffect(() => {
    if (config) {
      setWithdrawalTimer(config.withdrawalTimer.toString());
      setIsTimerAvailable(config.isTimerAvailable);
    }
  }, [config]);

  const handleSave = async () => {
    try {
      await updateMutation.mutateAsync({
        withdrawalTimer: parseInt(withdrawalTimer) || 0,
        isTimerAvailable,
      });
      toast.success("تم حفظ الإعدادات بنجاح");
    } catch (error: any) {
      toast.error(error.message || "فشل حفظ الإعدادات");
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">الإعدادات</h1>

        <Card>
          <CardHeader>
            <CardTitle>إعدادات النظام</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {isLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : (
              <>
                <div className="space-y-2">
                  <Label htmlFor="withdrawalTimer">مؤقت السحب (بالدقائق)</Label>
                  <Input
                    id="withdrawalTimer"
                    type="number"
                    min="0"
                    value={withdrawalTimer}
                    onChange={(e) => setWithdrawalTimer(e.target.value)}
                    placeholder="أدخل عدد الدقائق"
                  />
                  <p className="text-sm text-gray-500">
                    الوقت المسموح به قبل السماح بعملية السحب التالية
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id="isTimerAvailable"
                    checked={isTimerAvailable}
                    onChange={(e) => setIsTimerAvailable(e.target.checked)}
                    className="w-4 h-4 cursor-pointer"
                  />
                  <Label htmlFor="isTimerAvailable" className="cursor-pointer">
                    تفعيل مؤقت السحب
                  </Label>
                </div>

                <Button
                  onClick={handleSave}
                  disabled={updateMutation.isPending}
                  className="w-full"
                >
                  {updateMutation.isPending ? "جاري الحفظ..." : "حفظ الإعدادات"}
                </Button>
              </>
            )}
          </CardContent>
        </Card>

        {/* System Info */}
        <Card>
          <CardHeader>
            <CardTitle>معلومات النظام</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-gray-600">اسم التطبيق</p>
              <p className="font-medium">Binance Admin Dashboard</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">قاعدة البيانات</p>
              <p className="font-medium">Supabase</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">الإصدار</p>
              <p className="font-medium">1.0.0</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
