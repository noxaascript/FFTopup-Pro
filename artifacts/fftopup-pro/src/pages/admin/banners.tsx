import { useListBanners, useCreateBanner, useUpdateBanner, useDeleteBanner } from "@workspace/api-client-react";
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
import { Plus, Edit2, Trash2, Image as ImageIcon } from "lucide-react";

export default function AdminBanners() {
  const { toast } = useToast();
  const { data: bannersRes, refetch } = useListBanners({ query: { enabled: true } });
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const banners = bannersRes?.data || [];

  const createMutation = useCreateBanner();
  const updateMutation = useUpdateBanner();
  const deleteMutation = useDeleteBanner();

  const form = useForm({
    defaultValues: { title: "", subtitle: "", imageUrl: "", linkUrl: "", position: "hero", status: "active", sortOrder: 0 }
  });

  const onSubmit = (values: any) => {
    const payload = { ...values, sortOrder: Number(values.sortOrder) };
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

  const handleEdit = (b: any) => {
    form.reset({
      title: b.title, subtitle: b.subtitle || "", imageUrl: b.imageUrl || "", 
      linkUrl: b.linkUrl || "", position: b.position, status: b.status, sortOrder: b.sortOrder || 0
    });
    setEditingId(b.id);
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if(confirm("Delete this banner?")) {
      deleteMutation.mutate({ id }, { onSuccess: () => { toast({ title: "Deleted" }); refetch(); } });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Banners</h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-orange-500 hover:bg-orange-600 text-white" onClick={() => { form.reset(); setEditingId(null); }}>
              <Plus className="w-4 h-4 mr-2" /> Add Banner
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-[#1a1a24] border-white/10 text-white">
            <DialogHeader><DialogTitle>{editingId ? "Edit Banner" : "New Banner"}</DialogTitle></DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField control={form.control} name="title" render={({ field }) => (
                  <FormItem><FormLabel>Title</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                )} />
                <FormField control={form.control} name="subtitle" render={({ field }) => (
                  <FormItem><FormLabel>Subtitle</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                )} />
                <FormField control={form.control} name="imageUrl" render={({ field }) => (
                  <FormItem><FormLabel>Image URL</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                )} />
                <FormField control={form.control} name="linkUrl" render={({ field }) => (
                  <FormItem><FormLabel>Link URL</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                )} />
                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="position" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Position</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger><SelectValue/></SelectTrigger></FormControl>
                        <SelectContent><SelectItem value="hero">Hero</SelectItem><SelectItem value="sidebar">Sidebar</SelectItem></SelectContent>
                      </Select>
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="status" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Status</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger><SelectValue/></SelectTrigger></FormControl>
                        <SelectContent><SelectItem value="active">Active</SelectItem><SelectItem value="inactive">Inactive</SelectItem></SelectContent>
                      </Select>
                    </FormItem>
                  )} />
                </div>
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
              <TableHead>Preview</TableHead>
              <TableHead>Title</TableHead>
              <TableHead>Position</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {banners.map((b) => (
              <TableRow key={b.id} className="border-white/10 hover:bg-white/5">
                <TableCell>
                  {b.imageUrl ? (
                    <img src={b.imageUrl} alt={b.title} className="w-24 h-12 object-cover rounded" />
                  ) : (
                    <div className="w-24 h-12 bg-white/10 rounded flex items-center justify-center"><ImageIcon className="w-4 h-4 text-white/50"/></div>
                  )}
                </TableCell>
                <TableCell className="font-medium">{b.title}</TableCell>
                <TableCell><Badge variant="outline">{b.position}</Badge></TableCell>
                <TableCell>
                  <Badge variant="outline" className={b.status === 'active' ? 'text-green-400' : 'text-gray-400'}>{b.status}</Badge>
                </TableCell>
                <TableCell className="text-right space-x-2">
                  <Button variant="ghost" size="icon" onClick={() => handleEdit(b)}><Edit2 className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(b.id)} className="text-red-500"><Trash2 className="h-4 w-4" /></Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
