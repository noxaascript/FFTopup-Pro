import { useListInvoices } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

export default function AdminInvoices() {
  const { data: invRes } = useListInvoices({ params: { limit: 50 } });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Invoices</h1>
      </div>

      <div className="rounded-md border border-white/10 bg-[#1a1a24]">
        <Table>
          <TableHeader>
            <TableRow className="border-white/10 hover:bg-transparent">
              <TableHead>Invoice #</TableHead>
              <TableHead>Transaction</TableHead>
              <TableHead>User ID</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {invRes?.data.map((inv) => (
              <TableRow key={inv.id} className="border-white/10 hover:bg-white/5">
                <TableCell className="font-medium text-xs font-mono">{inv.invoiceNumber}</TableCell>
                <TableCell className="text-xs text-white/70">{inv.transactionId.substring(0, 8)}</TableCell>
                <TableCell className="text-xs">{inv.userId.substring(0, 8)}</TableCell>
                <TableCell className="font-bold">${inv.amount.toFixed(2)}</TableCell>
                <TableCell>
                  <Badge variant="outline" className={`capitalize ${inv.status === 'paid' ? 'text-green-400 border-green-500/30' : 'text-yellow-400 border-yellow-500/30'}`}>
                    {inv.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-xs">{format(new Date(inv.createdAt), 'MMM dd, HH:mm')}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
