import { useListTransactions, useGetTransactionStats } from "@workspace/api-client-react";
import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format } from "date-fns";

export default function AdminTransactions() {
  const [status, setStatus] = useState<string>("all");
  const { data: stats } = useGetTransactionStats();
  const { data: txRes } = useListTransactions({ status: status !== "all" ? (status as "pending" | "processing" | "completed" | "failed" | "cancelled") : undefined, limit: 50 });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Transactions</h1>
        <div className="flex items-center gap-4">
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="w-[180px] bg-[#1a1a24] border-white/10">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="failed">Failed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-[#1a1a24] border-white/10">
          <CardContent className="p-4">
            <div className="text-sm text-white/70">Total</div>
            <div className="text-2xl font-bold">{stats?.total || 0}</div>
          </CardContent>
        </Card>
        <Card className="bg-[#1a1a24] border-white/10">
          <CardContent className="p-4">
            <div className="text-sm text-white/70">Completed</div>
            <div className="text-2xl font-bold text-green-500">{stats?.completed || 0}</div>
          </CardContent>
        </Card>
        <Card className="bg-[#1a1a24] border-white/10">
          <CardContent className="p-4">
            <div className="text-sm text-white/70">Pending</div>
            <div className="text-2xl font-bold text-yellow-500">{stats?.pending || 0}</div>
          </CardContent>
        </Card>
        <Card className="bg-[#1a1a24] border-white/10">
          <CardContent className="p-4">
            <div className="text-sm text-white/70">Failed</div>
            <div className="text-2xl font-bold text-red-500">{stats?.failed || 0}</div>
          </CardContent>
        </Card>
      </div>

      <div className="rounded-md border border-white/10 bg-[#1a1a24]">
        <Table>
          <TableHeader>
            <TableRow className="border-white/10 hover:bg-transparent">
              <TableHead>Invoice #</TableHead>
              <TableHead>User ID</TableHead>
              <TableHead>Product</TableHead>
              <TableHead>Player</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {txRes?.data.map((tx) => (
              <TableRow key={tx.id} className="border-white/10 hover:bg-white/5">
                <TableCell className="font-medium text-xs">{tx.id.substring(0, 8).toUpperCase()}</TableCell>
                <TableCell className="text-xs text-white/70">{tx.userId.substring(0, 8)}</TableCell>
                <TableCell>{tx.productName}</TableCell>
                <TableCell className="text-xs">{tx.uid} ({tx.server})</TableCell>
                <TableCell>${(tx.total ?? tx.amount).toFixed(2)}</TableCell>
                <TableCell>
                  <Badge variant="outline" className={`capitalize ${tx.status === 'completed' ? 'text-green-400 border-green-500/30 bg-green-500/10' : tx.status === 'pending' ? 'text-yellow-400 border-yellow-500/30 bg-yellow-500/10' : 'text-red-400 border-red-500/30 bg-red-500/10'}`}>
                    {tx.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-xs">{format(new Date(tx.createdAt), 'MMM dd, HH:mm')}</TableCell>
              </TableRow>
            ))}
            {txRes?.data.length === 0 && (
              <TableRow><TableCell colSpan={7} className="text-center py-8 text-white/50">No transactions found</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
