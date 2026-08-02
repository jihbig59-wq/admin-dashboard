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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Plus, Edit2, Trash2, DollarSign, Zap } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function Users() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterRole, setFilterRole] = useState<"all" | "admin" | "user">("all");
  const [openDialog, setOpenDialog] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [openBalanceDialog, setOpenBalanceDialog] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [balanceAmount, setBalanceAmount] = useState("");
  const [balanceOperation, setBalanceOperation] = useState<"add" | "subtract">("add");

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    name: "",
    amount: 0,
    isAdmin: false,
  });

  const [page, setPage] = useState(1);
  const [limit] = useState(20);

  const utils = trpc.useUtils();
  const { data: response, isLoading, refetch } = trpc.users.list.useQuery({
    page,
    limit,
    search: searchTerm || undefined,
  });
  const createMutation = trpc.users.create.useMutation();
  const deleteMutation = trpc.users.delete.useMutation();
  const updateBalanceMutation = trpc.users.updateBalance.useMutation();

  const users = response?.users || [];
  const totalPages = response?.pages || 1;

  const filteredUsers = users.filter((user: any) => {
    const matchesRole =
      filterRole === "all" || (filterRole === "admin" ? user.isAdmin : !user.isAdmin);
    return matchesRole;
  });

  const handleCreateUser = async () => {
    try {
      await createMutation.mutateAsync(formData);
      toast.success("تم إنشاء المستخدم بنجاح");
      setOpenDialog(false);
      setFormData({ email: "", password: "", name: "", amount: 0, isAdmin: false });
      await refetch();
    } catch (error: any) {
      toast.error(error.message || "فشل إنشاء المستخدم");
    }
  };

  const handleDeleteUser = async () => {
    if (!selectedUserId) return;
    try {
      await deleteMutation.mutateAsync({ id: selectedUserId });
      toast.success("تم حذف المستخدم بنجاح");
      setOpenDeleteDialog(false);
      await refetch();
    } catch (error: any) {
      toast.error(error.message || "فشل حذف المستخدم");
    }
  };

  const handleUpdateBalance = async () => {
    if (!selectedUserId || !balanceAmount) return;
    try {
      await updateBalanceMutation.mutateAsync({
        userId: selectedUserId,
        amount: parseFloat(balanceAmount),
        operation: balanceOperation,
      });
      toast.success("تم تحديث الرصيد بنجاح");
      setOpenBalanceDialog(false);
      setBalanceAmount("");
      await refetch();
    } catch (error: any) {
      toast.error(error.message || "فشل تحديث الرصيد");
    }
  };

  const handleToggleSwap = async (userId: number, currentStatus: boolean) => {
    toast.info("ميزة المبادلة قيد التطوير - يرجى تفعيلها يدويًا من قاعدة البيانات");
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header with Add Button */}
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">إدارة المستخدمين</h1>
          <Dialog open={openDialog} onOpenChange={setOpenDialog}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                إضافة مستخدم جديد
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>إضافة مستخدم جديد</DialogTitle>
                <DialogDescription>
                  أدخل بيانات المستخدم الجديد
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>البريد الإلكتروني</Label>
                  <Input
                    type="email"
                    placeholder="user@example.com"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                  />
                </div>
                <div>
                  <Label>كلمة المرور</Label>
                  <Input
                    type="password"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={(e) =>
                      setFormData({ ...formData, password: e.target.value })
                    }
                  />
                </div>
                <div>
                  <Label>الاسم</Label>
                  <Input
                    placeholder="اسم المستخدم"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                  />
                </div>
                <div>
                  <Label>الرصيد الابتدائي</Label>
                  <Input
                    type="number"
                    placeholder="0"
                    value={formData.amount}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        amount: parseFloat(e.target.value) || 0,
                      })
                    }
                  />
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="isAdmin"
                    checked={formData.isAdmin}
                    onChange={(e) =>
                      setFormData({ ...formData, isAdmin: e.target.checked })
                    }
                  />
                  <Label htmlFor="isAdmin">مسؤول</Label>
                </div>
                <Button
                  onClick={handleCreateUser}
                  disabled={createMutation.isPending}
                  className="w-full"
                >
                  {createMutation.isPending ? "جاري الإنشاء..." : "إنشاء المستخدم"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Search and Filter */}
        <div className="flex gap-4">
          <Input
            placeholder="البحث بالبريد الإلكتروني أو الاسم..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setPage(1);
            }}
            className="flex-1"
          />
          <Select value={filterRole} onValueChange={(value: any) => {
            setFilterRole(value);
            setPage(1);
          }}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">الكل</SelectItem>
              <SelectItem value="admin">مسؤول</SelectItem>
              <SelectItem value="user">مستخدم</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Users Table */}
        <Card>
          <CardHeader>
            <CardTitle>المستخدمون ({filteredUsers.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>الاسم</TableHead>
                  <TableHead>البريد الإلكتروني</TableHead>
                  <TableHead>الرصيد</TableHead>
                  <TableHead>الدور</TableHead>
                  <TableHead>المبادلة</TableHead>
                  <TableHead>تاريخ الإنشاء</TableHead>
                  <TableHead>الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      جاري التحميل...
                    </TableCell>
                  </TableRow>
                ) : filteredUsers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      لا توجد مستخدمون
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredUsers.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">{user.name}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>${user.amount.toLocaleString()}</TableCell>
                      <TableCell>
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-semibold ${
                            user.isAdmin
                              ? "bg-purple-100 text-purple-800"
                              : "bg-blue-100 text-blue-800"
                          }`}
                        >
                          {user.isAdmin ? "مسؤول" : "مستخدم"}
                        </span>
                      </TableCell>
                      <TableCell>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleToggleSwap(user.id, false)}
                            title="قيد التطوير"
                          >
                            <Zap className="h-4 w-4" />
                          </Button>
                      </TableCell>
                      <TableCell>
                        {new Date(user.created_at).toLocaleDateString("ar-SA")}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Dialog open={openBalanceDialog} onOpenChange={setOpenBalanceDialog}>
                            <DialogTrigger asChild>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setSelectedUserId(user.id)}
                              >
                                <DollarSign className="h-4 w-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>تعديل الرصيد</DialogTitle>
                              </DialogHeader>
                              <div className="space-y-4">
                                <div>
                                  <Label>العملية</Label>
                                  <Select
                                    value={balanceOperation}
                                    onValueChange={(value: any) =>
                                      setBalanceOperation(value)
                                    }
                                  >
                                    <SelectTrigger>
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="add">إضافة</SelectItem>
                                      <SelectItem value="subtract">خصم</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div>
                                  <Label>المبلغ</Label>
                                  <Input
                                    type="number"
                                    placeholder="0"
                                    value={balanceAmount}
                                    onChange={(e) => setBalanceAmount(e.target.value)}
                                  />
                                </div>
                                <Button
                                  onClick={handleUpdateBalance}
                                  disabled={updateBalanceMutation.isPending}
                                  className="w-full"
                                >
                                  {updateBalanceMutation.isPending
                                    ? "جاري التحديث..."
                                    : "تحديث الرصيد"}
                                </Button>
                              </div>
                            </DialogContent>
                          </Dialog>
                          <AlertDialog
                            open={openDeleteDialog}
                            onOpenChange={setOpenDeleteDialog}
                          >
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => setSelectedUserId(user.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>حذف المستخدم</AlertDialogTitle>
                                <AlertDialogDescription>
                                  هل أنت متأكد من حذف هذا المستخدم؟ لا يمكن التراجع عن هذه العملية.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <div className="flex gap-2 justify-end">
                                <AlertDialogCancel>إلغاء</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={handleDeleteUser}
                                  className="bg-red-600 hover:bg-red-700"
                                >
                                  حذف
                                </AlertDialogAction>
                              </div>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-4 pt-4 border-t">
                <div className="text-sm text-gray-600">
                  الصفحة {page} من {totalPages} ({response?.total || 0} مستخدم)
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
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
