import { useListVouchers, useCreateVoucher, useUpdateVoucher, useDeleteVoucher } from "@workspace/api-client-react";
import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { useToast } from "@/hooks/use-toast";
import { Plus, Edit2, Trash2 } from "lucide-react";
import { format } from "date-fns";

export default function AdminVouchers() {
  const { toast } = useToast();
  const { data: vouchersRes, refetch } = useListVouchers({ params: { limit: 100 } });
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const createMutation = useCreateVoucher();
  const updateMutation = useUpdateVoucher();
  const deleteMutation = useDeleteVoucher();

  const form = useForm({
    defaultValues: { code: "", type: "percentage", value: 0, minPurchase: 0, maxDiscount: 0, usageLimit: 0, status: "active", expiresAt: "" }
  });

  const onSubmit = (values: any) => {
    const payload = {
      ...values,
      value: Number(values.value),
      minPurchase: Number(values.minPurchase) || undefined,
      maxDiscount: Number(values.maxDiscount) || undefined,
      usageLimit: Number(values.usageLimit) || undefined,
      expiresAt: values.expiresAt || undefined
    };

    if (editingId) {
      updateMutation.mutate({ id: editingId, data: payload }, {
        onSuccess: () => { toast({ title: "Updated" }); setIsDialogOpen(false); refetch(); }
      });
    } else {
      createMutation.mutate({ data: payload }, {
        onSuccess: () => { toast({ title: "Created" }); setIsDialogOpen(false); refetch(); }
      });
    }
  };

  const handleEdit = (v: any) => {
    form.reset({
      code: v.code, type: v.type, value: v.value, minPurchase: v.minPurchase || 0,
      maxDiscount: v.maxDiscount || 0, usageLimit: v.usageLimit || 0, status: v.status,
      expiresAt: v.expiresAt ? new Date(v.expiresAt).toISOString().split('T')[0] : ""
    });
    setEditingId(v.id);
    setIsDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Vouchers</h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-orange-500 hover:bg-orange-600 text-white" onClick={() => { form.reset(); setEditingId(null); }}>
              <Plus className="w-4 h-4 mr-2" /> Add Voucher
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-[#1a1a24] border-white/10 text-white max-w-md">
            <DialogHeader><DialogTitle>{editingId ? "Edit Voucher" : "New Voucher"}</DialogTitle></DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField control={form.control} name="code" render={({ field }) => (
                  <FormItem><FormLabel>Code</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                )} />
                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="type" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger><SelectValue/></SelectTrigger></FormControl>
                        <SelectContent>
                          <SelectItem value="percentage">Percentage</SelectItem>
                          <SelectItem value="fixed">Fixed</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="value" render={({ field }) => (
                    <FormItem><FormLabel>Value</FormLabel><FormControl><Input type="number" {...field} /></FormControl></FormItem>
                  )} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="minPurchase" render={({ field }) => (
                    <FormItem><FormLabel>Min Purchase</FormLabel><FormControl><Input type="number" {...field} /></FormControl></FormItem>
                  )} />
                  <FormField control={form.control} name="maxDiscount" render={({ field }) => (
                    <FormItem><FormLabel>Max Discount</FormLabel><FormControl><Input type="number" {...field} /></FormControl></FormItem>
                  )} />
                </div>
                <FormField control={form.control} name="expiresAt" render={({ field }) => (
                  <FormItem><FormLabel>Expires At (YYYY-MM-DD)</FormLabel><FormControl><Input type="date" {...field} /></FormControl></FormItem>
                )} />
                <Button type="submit" className="w-full bg-orange-500 text-white">Save</Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="rounded-md border border-white/10 bg-[#1a1a24]">
        <Table>
          <TableHeader>
            <TableRow className="border-white/10 hover:bg-transparent">
              <TableHead>Code</TableHead>
              <TableHead>Discount</TableHead>
              <TableHead>Min Purchase</TableHead>
              <TableHead>Usage</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Expires</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {vouchersRes?.data.map((v) => (
              <TableRow key={v.id} className="border-white/10 hover:bg-white/5">
                <TableCell className="font-medium text-orange-400 font-mono">{v.code}</TableCell>
                <TableCell>{v.value}{v.type === 'percentage' ? '%' : '$'}</TableCell>
                <TableCell>{v.minPurchase ? `$${v.minPurchase}` : '-'}</TableCell>
                <TableCell>{v.usageCount || 0} / {v.usageLimit || '∞'}</TableCell>
                <TableCell>
                  <Badge variant="outline" className={v.status === 'active' ? 'text-green-400' : 'text-gray-400'}>{v.status}</Badge>
                </TableCell>
                <TableCell className="text-xs">{v.expiresAt ? format(new Date(v.expiresAt), 'MMM dd, yyyy') : '-'}</TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon" onClick={() => handleEdit(v)}><Edit2 className="h-4 w-4" /></Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
