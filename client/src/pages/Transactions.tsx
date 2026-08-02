import { useState } from "react";
import AdminLayout from "@/components/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { Label } from "@/components/ui/label";
import { Edit2 } from "lucide-react";

export default function Transactions() {
  const [statusFilter, setStatusFilter] = useState<"all" | "Processing" | "Completed" | "Failed">("all");
  const [userIdFilter, setUserIdFilter] = useState("");
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedTransactionId, setSelectedTransactionId] = useState<number | null>(null);
  const [newStatus, setNewStatus] = useState<"Processing" | "Completed" | "Failed">("Processing");
  const [page, setPage] = useState(1);
  const [limit] = useState(20);

  const utils = trpc.useUtils();
  const { data: response, isLoading, refetch } = trpc.transactions.list.useQuery({
    page,
    limit,
    status: statusFilter === "all" ? undefined : statusFilter,
    userId: userIdFilter ? parseInt(userIdFilter) : undefined,
  });
  const { data: usersResponse } = trpc.users.list.useQuery({ page: 1, limit: 1000 });
  const updateStatusMutation = trpc.transactions.updateStatus.useMutation();

  const transactions = response?.transactions || [];
  const totalPages = response?.pages || 1;
  const users = usersResponse?.users || [];

  const handleUpdateStatus = async () => {
    if (!selectedTransactionId) return;
    try {
      await updateStatusMutation.mutateAsync({
        id: selectedTransactionId,
        status: newStatus,
      });
      toast.success("تم تحديث حالة المعاملة بنجاح");
      setOpenDialog(false);
      await refetch();
    } catch (error: any) {
      toast.error(error.message || "فشل تحديث الحالة");
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Completed":
        return "bg-green-100 text-green-800";
      case "Processing":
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
      case "Processing":
        return "قيد المعالجة";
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
        <h1 className="text-3xl font-bold">إدارة المعاملات</h1>

        {/* Filters */}
        <div className="flex gap-4 flex-wrap">
          <Select value={statusFilter} onValueChange={(value: any) => setStatusFilter(value)}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">جميع الحالات</SelectItem>
              <SelectItem value="Processing">قيد المعالجة</SelectItem>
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

        {/* Transactions Table */}
        <Card>
          <CardHeader>
            <CardTitle>المعاملات ({transactions?.length || 0})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>معرف المعاملة</TableHead>
                    <TableHead>المستخدم</TableHead>
                    <TableHead>المبلغ</TableHead>
                    <TableHead>الشبكة</TableHead>
                    <TableHead>العنوان</TableHead>
                    <TableHead>الحالة</TableHead>
                    <TableHead>التاريخ</TableHead>
                    <TableHead>الإجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8">
                        جاري التحميل...
                      </TableCell>
                    </TableRow>
                  ) : !transactions || transactions.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8">
                        لا توجد معاملات
                      </TableCell>
                    </TableRow>
                  ) : (
                    transactions.map((transaction: any) => {
                      const user = users.find((u: any) => u.id === transaction.userId);
                      return (
                        <TableRow key={transaction.id}>
                          <TableCell className="font-mono text-sm">
                            {transaction.txId.substring(0, 8)}...
                          </TableCell>
                          <TableCell>
                            <div>
                              <p className="font-medium">{user?.name || "غير معروف"}</p>
                              <p className="text-sm text-gray-500">{user?.email}</p>
                            </div>
                          </TableCell>
                          <TableCell>${transaction.amount.toLocaleString()}</TableCell>
                          <TableCell>{transaction.selectedNetwork}</TableCell>
                          <TableCell className="font-mono text-sm">
                            {transaction.address.substring(0, 10)}...
                          </TableCell>
                          <TableCell>
                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(transaction.status)}`}>
                              {getStatusLabel(transaction.status)}
                            </span>
                          </TableCell>
                          <TableCell className="text-sm">
                            {new Date(transaction.created_at).toLocaleDateString("ar-SA")}
                          </TableCell>
                          <TableCell>
                            <Dialog open={openDialog} onOpenChange={setOpenDialog}>
                              <DialogTrigger asChild>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    setSelectedTransactionId(transaction.id);
                                    setNewStatus(transaction.status);
                                  }}
                                >
                                  <Edit2 className="h-4 w-4" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent>
                                <DialogHeader>
                                  <DialogTitle>تعديل حالة المعاملة</DialogTitle>
                                  <DialogDescription>
                                    تحديث حالة المعاملة رقم {selectedTransactionId}
                                  </DialogDescription>
                                </DialogHeader>
                                <div className="space-y-4">
                                  <div>
                                    <Label>الحالة الجديدة</Label>
                                    <Select
                                      value={newStatus}
                                      onValueChange={(value: any) => setNewStatus(value)}
                                    >
                                      <SelectTrigger>
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="Processing">قيد المعالجة</SelectItem>
                                        <SelectItem value="Completed">مكتملة</SelectItem>
                                        <SelectItem value="Failed">فشلت</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </div>
                                  <Button
                                    onClick={handleUpdateStatus}
                                    disabled={updateStatusMutation.isPending}
                                    className="w-full"
                                  >
                                    {updateStatusMutation.isPending
                                      ? "جاري التحديث..."
                                      : "تحديث الحالة"}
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
              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-4 pt-4 border-t">
                  <div className="text-sm text-gray-600">
                    الصفحة {page} من {totalPages} ({response?.total || 0} معاملة)
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage(Math.max(1, page - 1))}
                      disabled={page === 1}
                    >
                      السابق
                    </Button>
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      const pageNum = Math.max(1, page - 2) + i;
                      if (pageNum > totalPages) return null;
                      return (
                        <Button
                          key={pageNum}
                          variant={pageNum === page ? "default" : "outline"}
                          size="sm"
                          onClick={() => setPage(pageNum)}
                        >
                          {pageNum}
                        </Button>
                      );
                    })}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage(Math.min(totalPages, page + 1))}
                      disabled={page === totalPages}
                    >
                      التالي
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
