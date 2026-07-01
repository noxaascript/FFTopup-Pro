import { useListPromos, useCreatePromo, useUpdatePromo, useDeletePromo } from "@workspace/api-client-react";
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

export default function AdminPromos() {
  const { toast } = useToast();
  const { data: promosRes, refetch } = useListPromos({ query: { enabled: true } });
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const promos = promosRes?.data || [];
  const createMutation = useCreatePromo();
  const updateMutation = useUpdatePromo();
  const deleteMutation = useDeletePromo();

  const form = useForm({
    defaultValues: { title: "", description: "", discountType: "percentage", discountValue: 0, status: "active", startDate: "", endDate: "", imageUrl: "" }
  });

  const onSubmit = (values: any) => {
    const payload = {
      ...values,
      discountValue: Number(values.discountValue),
      startDate: values.startDate || undefined,
      endDate: values.endDate || undefined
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

  const handleEdit = (p: any) => {
    form.reset({
      title: p.title, description: p.description || "", discountType: p.discountType, discountValue: p.discountValue, status: p.status, imageUrl: p.imageUrl || "",
      startDate: p.startDate ? new Date(p.startDate).toISOString().split('T')[0] : "",
      endDate: p.endDate ? new Date(p.endDate).toISOString().split('T')[0] : ""
    });
    setEditingId(p.id);
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if(confirm("Delete this promo?")) {
      deleteMutation.mutate({ id }, { onSuccess: () => { toast({ title: "Deleted" }); refetch(); } });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Promos</h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-orange-500 hover:bg-orange-600 text-white" onClick={() => { form.reset(); setEditingId(null); }}>
              <Plus className="w-4 h-4 mr-2" /> Add Promo
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-[#1a1a24] border-white/10 text-white">
            <DialogHeader><DialogTitle>{editingId ? "Edit Promo" : "New Promo"}</DialogTitle></DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField control={form.control} name="title" render={({ field }) => (
                  <FormItem><FormLabel>Title</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                )} />
                <FormField control={form.control} name="description" render={({ field }) => (
                  <FormItem><FormLabel>Description</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                )} />
                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="discountType" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger><SelectValue/></SelectTrigger></FormControl>
                        <SelectContent><SelectItem value="percentage">Percentage</SelectItem><SelectItem value="fixed">Fixed</SelectItem></SelectContent>
                      </Select>
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="discountValue" render={({ field }) => (
                    <FormItem><FormLabel>Value</FormLabel><FormControl><Input type="number" {...field} /></FormControl></FormItem>
                  )} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="startDate" render={({ field }) => (
                    <FormItem><FormLabel>Start Date</FormLabel><FormControl><Input type="date" {...field} /></FormControl></FormItem>
                  )} />
                  <FormField control={form.control} name="endDate" render={({ field }) => (
                    <FormItem><FormLabel>End Date</FormLabel><FormControl><Input type="date" {...field} /></FormControl></FormItem>
                  )} />
                </div>
                <FormField control={form.control} name="status" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl><SelectTrigger><SelectValue/></SelectTrigger></FormControl>
                      <SelectContent><SelectItem value="active">Active</SelectItem><SelectItem value="inactive">Inactive</SelectItem></SelectContent>
                    </Select>
                  </FormItem>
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
              <TableHead>Title</TableHead>
              <TableHead>Discount</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Ends</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {promos.map((p) => (
              <TableRow key={p.id} className="border-white/10 hover:bg-white/5">
                <TableCell className="font-medium">{p.title}</TableCell>
                <TableCell>{p.discountValue}{p.discountType === 'percentage' ? '%' : '$'}</TableCell>
                <TableCell>
                  <Badge variant="outline" className={p.status === 'active' ? 'text-green-400' : 'text-gray-400'}>{p.status}</Badge>
                </TableCell>
                <TableCell className="text-xs">{p.endDate ? format(new Date(p.endDate), 'MMM dd, yyyy') : '-'}</TableCell>
                <TableCell className="text-right space-x-2">
                  <Button variant="ghost" size="icon" onClick={() => handleEdit(p)}><Edit2 className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(p.id)} className="text-red-500"><Trash2 className="h-4 w-4" /></Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
