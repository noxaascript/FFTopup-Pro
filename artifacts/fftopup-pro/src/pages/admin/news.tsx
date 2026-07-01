import { useListNews, useCreateNews, useUpdateNews, useDeleteNews } from "@workspace/api-client-react";
import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { useToast } from "@/hooks/use-toast";
import { Plus, Edit2, Trash2 } from "lucide-react";
import { format } from "date-fns";

export default function AdminNews() {
  const { toast } = useToast();
  const { data: newsRes, refetch } = useListNews({ params: { limit: 50 } });
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const createMutation = useCreateNews();
  const updateMutation = useUpdateNews();
  const deleteMutation = useDeleteNews();

  const form = useForm({
    defaultValues: { title: "", content: "", excerpt: "", category: "News", status: "published", imageUrl: "" }
  });

  const onSubmit = (values: any) => {
    if (editingId) {
      updateMutation.mutate({ id: editingId, data: values }, {
        onSuccess: () => { toast({ title: "Updated" }); setIsDialogOpen(false); refetch(); }
      });
    } else {
      createMutation.mutate({ data: values }, {
        onSuccess: () => { toast({ title: "Created" }); setIsDialogOpen(false); refetch(); }
      });
    }
  };

  const handleEdit = (n: any) => {
    form.reset({
      title: n.title, content: n.content, excerpt: n.excerpt || "", 
      category: n.category, status: n.status, imageUrl: n.imageUrl || ""
    });
    setEditingId(n.id);
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if(confirm("Delete this news?")) {
      deleteMutation.mutate({ id }, {
        onSuccess: () => { toast({ title: "Deleted" }); refetch(); }
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">News & Updates</h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-orange-500 hover:bg-orange-600 text-white" onClick={() => { form.reset(); setEditingId(null); }}>
              <Plus className="w-4 h-4 mr-2" /> Add News
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-[#1a1a24] border-white/10 text-white max-w-2xl">
            <DialogHeader><DialogTitle>{editingId ? "Edit News" : "New News"}</DialogTitle></DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField control={form.control} name="title" render={({ field }) => (
                  <FormItem><FormLabel>Title</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                )} />
                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="category" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger><SelectValue/></SelectTrigger></FormControl>
                        <SelectContent>
                          <SelectItem value="News">News</SelectItem>
                          <SelectItem value="Event">Event</SelectItem>
                          <SelectItem value="Update">Update</SelectItem>
                          <SelectItem value="Maintenance">Maintenance</SelectItem>
                          <SelectItem value="Promo">Promo</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="status" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Status</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger><SelectValue/></SelectTrigger></FormControl>
                        <SelectContent>
                          <SelectItem value="published">Published</SelectItem>
                          <SelectItem value="draft">Draft</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )} />
                </div>
                <FormField control={form.control} name="imageUrl" render={({ field }) => (
                  <FormItem><FormLabel>Image URL</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                )} />
                <FormField control={form.control} name="excerpt" render={({ field }) => (
                  <FormItem><FormLabel>Excerpt</FormLabel><FormControl><Textarea className="h-20" {...field} /></FormControl></FormItem>
                )} />
                <FormField control={form.control} name="content" render={({ field }) => (
                  <FormItem><FormLabel>Content (HTML/Markdown)</FormLabel><FormControl><Textarea className="h-40" {...field} /></FormControl></FormItem>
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
              <TableHead>Category</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Views</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {newsRes?.data.map((n) => (
              <TableRow key={n.id} className="border-white/10 hover:bg-white/5">
                <TableCell className="font-medium max-w-[200px] truncate">{n.title}</TableCell>
                <TableCell><Badge variant="outline">{n.category}</Badge></TableCell>
                <TableCell>
                  <Badge variant="outline" className={n.status === 'published' ? 'text-green-400' : 'text-yellow-400'}>{n.status}</Badge>
                </TableCell>
                <TableCell>{n.viewsCount}</TableCell>
                <TableCell className="text-xs">{format(new Date(n.createdAt), 'MMM dd, yyyy')}</TableCell>
                <TableCell className="text-right space-x-2">
                  <Button variant="ghost" size="icon" onClick={() => handleEdit(n)}><Edit2 className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(n.id)} className="text-red-500"><Trash2 className="h-4 w-4" /></Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
