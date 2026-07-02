import { useListPayments, useGetPaymentStats } from "@workspace/api-client-react";
import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format } from "date-fns";

export default function AdminPayments() {
  const [status, setStatus] = useState<string>("all");
  const { data: stats } = useGetPaymentStats();
  const { data: paymentsRes } = useListPayments({ status: status !== "all" ? (status as "pending" | "completed" | "failed" | "cancelled") : undefined, limit: 50 });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Payments</h1>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-[180px] bg-[#1a1a24] border-white/10">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="paid">Paid</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="failed">Failed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-[#1a1a24] border-white/10">
          <CardContent className="p-4">
            <div className="text-sm text-white/70">Total Volume</div>
            <div className="text-2xl font-bold">${stats?.totalRevenue?.toFixed(2) || '0.00'}</div>
          </CardContent>
        </Card>
      </div>

      <div className="rounded-md border border-white/10 bg-[#1a1a24]">
        <Table>
          <TableHeader>
            <TableRow className="border-white/10 hover:bg-transparent">
              <TableHead>Transaction ID</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Method</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Reference</TableHead>
              <TableHead>Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paymentsRes?.data.map((pay) => (
              <TableRow key={pay.id} className="border-white/10 hover:bg-white/5">
                <TableCell className="font-medium text-xs text-white/70">{pay.transactionId.substring(0, 8)}</TableCell>
                <TableCell>${pay.amount.toFixed(2)}</TableCell>
                <TableCell>{pay.methodName}</TableCell>
                <TableCell>
                  <Badge variant="outline" className={`capitalize ${pay.status === 'completed' ? 'text-green-400 border-green-500/30' : pay.status === 'pending' ? 'text-yellow-400 border-yellow-500/30' : 'text-red-400 border-red-500/30'}`}>
                    {pay.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-xs">{pay.referenceNumber || '-'}</TableCell>
                <TableCell className="text-xs">{format(new Date(pay.createdAt), 'MMM dd, HH:mm')}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
