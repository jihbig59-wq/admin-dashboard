import { useState } from "react";
import AdminLayout from "@/components/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Edit2, Trash2 } from "lucide-react";

const CURRENCIES = [
  { symbol: "BTC", name: "Bitcoin" },
  { symbol: "TRON", name: "Tron" },
  { symbol: "BNB", name: "Binance Coin" },
  { symbol: "USDT", name: "Tether" },
  { symbol: "ETH", name: "Ethereum" },
];

export default function Swaps() {
  const [statusFilter, setStatusFilter] = useState<"all" | "Pending" | "Completed" | "Failed">("all");
  const [userIdFilter, setUserIdFilter] = useState("");
  const [openDialog, setOpenDialog] = useState(false);
  const [openStatusDialog, setOpenStatusDialog] = useState(false);
  const [selectedSwapId, setSelectedSwapId] = useState<number | null>(null);
  const [newStatus, setNewStatus] = useState<"Pending" | "Completed" | "Failed">("Pending");
  const [txHash, setTxHash] = useState("");
  const [notes, setNotes] = useState("");

  // Form state for creating new swap
  const [formData, setFormData] = useState({
    userId: "",
    fromCurrency: "BTC",
    toCurrency: "TRON",
    fromAmount: "",
    exchangeRate: "",
  });

  const utils = trpc.useUtils();
  const { data: swaps, isLoading, refetch } = trpc.swaps.list.useQuery({
    status: statusFilter === "all" ? undefined : statusFilter,
    userId: userIdFilter ? parseInt(userIdFilter) : undefined,
  });
  const { data: usersResponse } = trpc.users.list.useQuery({ page: 1, limit: 1000 });
  const { data: currencies } = trpc.currencies.list.useQuery();

  const users = usersResponse?.users || [];
  const createSwapMutation = trpc.swaps.create.useMutation();
  const updateStatusMutation = trpc.swaps.updateStatus.useMutation();

  const handleCreateSwap = async () => {
    if (!formData.userId || !formData.fromAmount || !formData.exchangeRate) {
      toast.error("يرجى ملء جميع الحقول المطلوبة");
      return;
    }

    try {
      const fromAmount = parseFloat(formData.fromAmount);
      const exchangeRate = parseFloat(formData.exchangeRate);
      const toAmount = fromAmount * exchangeRate;

      await createSwapMutation.mutateAsync({
        userId: parseInt(formData.userId),
        fromCurrency: formData.fromCurrency,
        toCurrency: formData.toCurrency,
        fromAmount,
        toAmount,
        exchangeRate,
      });

      toast.success("تم إنشاء المبادلة بنجاح");
      setOpenDialog(false);
      setFormData({
        userId: "",
        fromCurrency: "BTC",
        toCurrency: "TRON",
        fromAmount: "",
        exchangeRate: "",
      });
      await refetch();
    } catch (error: any) {
      toast.error(error.message || "فشل إنشاء المبادلة");
    }
  };

  const handleUpdateStatus = async () => {
    if (!selectedSwapId) return;
    try {
      await updateStatusMutation.mutateAsync({
        id: selectedSwapId,
        status: newStatus,
        txHash: txHash || undefined,
        notes: notes || undefined,
      });
      toast.success("تم تحديث حالة المبادلة بنجاح");
      setOpenStatusDialog(false);
      setTxHash("");
      setNotes("");
      await refetch();
    } catch (error: any) {
      toast.error(error.message || "فشل تحديث الحالة");
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Completed":
        return "bg-green-100 text-green-800";
      case "Pending":
        return "bg-yellow-100 text-yellow-800";
      case "Failed":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "Completed":
        return "مكتملة";
      case "Pending":
        return "قيد الانتظار";
      case "Failed":
        return "فشلت";
      default:
        return status;
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">إدارة المبادلات</h1>
          <Dialog open={openDialog} onOpenChange={setOpenDialog}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                إنشاء مبادلة جديدة
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>إنشاء مبادلة جديدة</DialogTitle>
                <DialogDescription>
                  قم بإنشاء عملية مبادلة عملات للمستخدم
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>المستخدم</Label>
                  <Select value={formData.userId} onValueChange={(value) => setFormData({ ...formData, userId: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="اختر المستخدم" />
                    </SelectTrigger>
                    <SelectContent>
                      {users?.map((user) => (
                        <SelectItem key={user.id} value={user.id.toString()}>
                          {user.name} ({user.email})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>من العملة</Label>
                    <Select value={formData.fromCurrency} onValueChange={(value) => setFormData({ ...formData, fromCurrency: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CURRENCIES.map((curr) => (
                          <SelectItem key={curr.symbol} value={curr.symbol}>
                            {curr.symbol}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>إلى العملة</Label>
                    <Select value={formData.toCurrency} onValueChange={(value) => setFormData({ ...formData, toCurrency: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CURRENCIES.map((curr) => (
                          <SelectItem key={curr.symbol} value={curr.symbol}>
                            {curr.symbol}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label>المبلغ المراد تحويله</Label>
                  <Input
                    type="number"
                    placeholder="0.00"
                    value={formData.fromAmount}
                    onChange={(e) => setFormData({ ...formData, fromAmount: e.target.value })}
                  />
                </div>

                <div>
                  <Label>سعر الصرف</Label>
                  <Input
                    type="number"
                    placeholder="1.0"
                    step="0.01"
                    value={formData.exchangeRate}
                    onChange={(e) => setFormData({ ...formData, exchangeRate: e.target.value })}
                  />
                </div>

                {formData.fromAmount && formData.exchangeRate && (
                  <div className="bg-blue-50 p-3 rounded-lg">
                    <p className="text-sm text-gray-600">المبلغ المستقبل:</p>
                    <p className="text-lg font-bold text-blue-600">
                      {(parseFloat(formData.fromAmount) * parseFloat(formData.exchangeRate)).toFixed(8)} {formData.toCurrency}
                    </p>
                  </div>
                )}

                <Button
                  onClick={handleCreateSwap}
                  disabled={createSwapMutation.isPending}
                  className="w-full"
                >
                  {createSwapMutation.isPending ? "جاري الإنشاء..." : "إنشاء المبادلة"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Filters */}
        <div className="flex gap-4 flex-wrap">
          <Select value={statusFilter} onValueChange={(value: any) => setStatusFilter(value)}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">جميع الحالات</SelectItem>
              <SelectItem value="Pending">قيد الانتظار</SelectItem>
              <SelectItem value="Completed">مكتملة</SelectItem>
              <SelectItem value="Failed">فشلت</SelectItem>
            </SelectContent>
          </Select>

          <Input
            placeholder="البحث برقم المستخدم..."
            value={userIdFilter}
            onChange={(e) => setUserIdFilter(e.target.value)}
            className="w-40"
          />
        </div>

        {/* Swaps Table */}
        <Card>
          <CardHeader>
            <CardTitle>المبادلات ({swaps?.length || 0})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>المستخدم</TableHead>
                    <TableHead>من</TableHead>
                    <TableHead>إلى</TableHead>
                    <TableHead>المبلغ المرسل</TableHead>
                    <TableHead>المبلغ المستقبل</TableHead>
                    <TableHead>سعر الصرف</TableHead>
                    <TableHead>الحالة</TableHead>
                    <TableHead>التاريخ</TableHead>
                    <TableHead>الإجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center py-8">
                        جاري التحميل...
                      </TableCell>
                    </TableRow>
                  ) : !swaps || swaps.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center py-8">
                        لا توجد مبادلات
                      </TableCell>
                    </TableRow>
                  ) : (
                    swaps.map((swap: any) => {
                      const user = users.find((u: any) => u.id === swap.userId);
                      return (
                        <TableRow key={swap.id}>
                          <TableCell>
                            <div>
                              <p className="font-medium">{user?.name || "غير معروف"}</p>
                              <p className="text-sm text-gray-500">{user?.email}</p>
                            </div>
                          </TableCell>
                          <TableCell className="font-semibold">{swap.fromCurrency}</TableCell>
                          <TableCell className="font-semibold">{swap.toCurrency}</TableCell>
                          <TableCell>{swap.fromAmount.toLocaleString()}</TableCell>
                          <TableCell>{swap.toAmount.toLocaleString()}</TableCell>
                          <TableCell>{swap.exchangeRate.toFixed(8)}</TableCell>
                          <TableCell>
                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(swap.status)}`}>
                              {getStatusLabel(swap.status)}
                            </span>
                          </TableCell>
                          <TableCell className="text-sm">
                            {new Date(swap.created_at).toLocaleDateString("ar-SA")}
                          </TableCell>
                          <TableCell>
                            <Dialog open={openStatusDialog} onOpenChange={setOpenStatusDialog}>
                              <DialogTrigger asChild>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    setSelectedSwapId(swap.id);
                                    setNewStatus(swap.status);
                                    setTxHash(swap.txHash || "");
                                    setNotes(swap.notes || "");
                                  }}
                                >
                                  <Edit2 className="h-4 w-4" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent>
                                <DialogHeader>
                                  <DialogTitle>تحديث حالة المبادلة</DialogTitle>
                                </DialogHeader>
                                <div className="space-y-4">
                                  <div>
                                    <Label>الحالة الجديدة</Label>
                                    <Select value={newStatus} onValueChange={(value: any) => setNewStatus(value)}>
                                      <SelectTrigger>
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="Pending">قيد الانتظار</SelectItem>
                                        <SelectItem value="Completed">مكتملة</SelectItem>
                                        <SelectItem value="Failed">فشلت</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </div>
                                  <div>
                                    <Label>رقم المعاملة (اختياري)</Label>
                                    <Input
                                      placeholder="0x..."
                                      value={txHash}
                                      onChange={(e) => setTxHash(e.target.value)}
                                    />
                                  </div>
                                  <div>
                                    <Label>ملاحظات (اختياري)</Label>
                                    <Input
                                      placeholder="أضف ملاحظات..."
                                      value={notes}
                                      onChange={(e) => setNotes(e.target.value)}
                                    />
                                  </div>
                                  <Button
                                    onClick={handleUpdateStatus}
                                    disabled={updateStatusMutation.isPending}
                                    className="w-full"
                                  >
                                    {updateStatusMutation.isPending ? "جاري التحديث..." : "تحديث الحالة"}
                                  </Button>
                                </div>
                              </DialogContent>
                            </Dialog>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
