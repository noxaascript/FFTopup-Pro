import { useListUsers, useBanUser, useDeleteUser, useGetUserStats } from "@workspace/api-client-react";
import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { ShieldAlert, Trash2, Search, UserCheck } from "lucide-react";

export default function AdminUsers() {
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  
  const { data: usersRes, refetch } = useListUsers({ params: { search, limit: 50 } });
  const { data: stats } = useGetUserStats();
  
  const banMutation = useBanUser();
  const deleteMutation = useDeleteUser();

  const handleBan = (id: string, currentlyBanned: boolean) => {
    banMutation.mutate({ id, data: { banned: !currentlyBanned } }, {
      onSuccess: () => {
        toast({ title: "Success", description: `User ${currentlyBanned ? 'unbanned' : 'banned'} successfully` });
        refetch();
      }
    });
  };

  const handleDelete = (id: string) => {
    if(confirm("Are you sure you want to delete this user?")) {
      deleteMutation.mutate({ id }, {
        onSuccess: () => {
          toast({ title: "Deleted", description: "User deleted" });
          refetch();
        }
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Users</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-[#1a1a24] border-white/10">
          <CardContent className="p-4 flex justify-between items-center">
            <div>
              <div className="text-sm text-white/70">Total Users</div>
              <div className="text-2xl font-bold">{stats?.total || 0}</div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-[#1a1a24] border-white/10">
          <CardContent className="p-4 flex justify-between items-center">
            <div>
              <div className="text-sm text-white/70">Active</div>
              <div className="text-2xl font-bold text-green-500">{stats?.active || 0}</div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-[#1a1a24] border-white/10">
          <CardContent className="p-4 flex justify-between items-center">
            <div>
              <div className="text-sm text-white/70">Banned</div>
              <div className="text-2xl font-bold text-red-500">{stats?.banned || 0}</div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-[#1a1a24] border-white/10">
          <CardContent className="p-4 flex justify-between items-center">
            <div>
              <div className="text-sm text-white/70">New Today</div>
              <div className="text-2xl font-bold text-orange-500">{stats?.newToday || 0}</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/50" />
          <Input 
            placeholder="Search users..." 
            className="pl-9 bg-[#1a1a24] border-white/10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="rounded-md border border-white/10 bg-[#1a1a24]">
        <Table>
          <TableHeader>
            <TableRow className="border-white/10 hover:bg-transparent">
              <TableHead>Username</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Spent</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {usersRes?.data.map((user) => (
              <TableRow key={user.id} className="border-white/10 hover:bg-white/5">
                <TableCell className="font-medium">{user.username}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>
                  <Badge variant="outline" className="border-orange-500/50 text-orange-400 capitalize">{user.role}</Badge>
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className={`capitalize ${user.status === 'active' ? 'bg-green-500/20 text-green-400 border-green-500/30' : 'bg-red-500/20 text-red-400 border-red-500/30'}`}>
                    {user.status}
                  </Badge>
                </TableCell>
                <TableCell>${user.totalSpent?.toFixed(2) || '0.00'}</TableCell>
                <TableCell>{new Date(user.createdAt).toLocaleDateString()}</TableCell>
                <TableCell className="text-right space-x-2">
                  <Button variant="ghost" size="icon" onClick={() => handleBan(user.id, user.status === 'banned')}>
                    {user.status === 'banned' ? <UserCheck className="h-4 w-4 text-green-500" /> : <ShieldAlert className="h-4 w-4 text-yellow-500" />}
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(user.id)} className="text-red-500 hover:text-red-600 hover:bg-red-500/10">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {usersRes?.data.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-white/50">No users found</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
