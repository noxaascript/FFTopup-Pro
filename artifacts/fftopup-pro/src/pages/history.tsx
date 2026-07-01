import { useLocation } from "wouter";
import { useGetMyTransactions, useGetMyInvoices } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { Loader2, Receipt, ExternalLink } from "lucide-react";

export default function History() {
  const [, setLocation] = useLocation();
  const { data: txRes, isLoading: txLoading } = useGetMyTransactions({ params: { limit: 50 } });
  const { data: invRes, isLoading: invLoading } = useGetMyInvoices({ params: { limit: 50 } });

  const transactions = txRes?.data || [];
  const invoices = invRes?.data || [];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'pending': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'failed': return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'cancelled': return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl">
      <h1 className="text-3xl font-bold text-white mb-8">Transaction History</h1>

      <Tabs defaultValue="transactions" className="w-full">
        <TabsList className="mb-6">
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
          <TabsTrigger value="invoices">Invoices</TabsTrigger>
        </TabsList>

        <TabsContent value="transactions" className="space-y-4">
          {txLoading ? (
            <div className="flex justify-center p-8"><Loader2 className="w-6 h-6 animate-spin text-orange-500" /></div>
          ) : transactions.length > 0 ? (
            transactions.map(tx => (
              <Card key={tx.id} className="bg-card border-border hover:border-orange-500/50 transition-colors">
                <CardContent className="p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center">
                      <Receipt className="w-6 h-6 text-muted-foreground" />
                    </div>
                    <div>
                      <div className="font-bold text-white text-lg">{tx.productName}</div>
                      <div className="text-sm text-muted-foreground flex gap-2">
                        <span>{format(new Date(tx.createdAt), 'MMM dd, yyyy HH:mm')}</span>
                        <span>•</span>
                        <span>UID: {tx.uid}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between w-full sm:w-auto gap-4">
                    <div className="text-right">
                      <div className="font-bold text-orange-400">${tx.totalAmount.toFixed(2)}</div>
                      <Badge variant="outline" className={`mt-1 capitalize ${getStatusColor(tx.status)}`}>
                        {tx.status}
                      </Badge>
                    </div>
                    {tx.status === 'pending' && (
                      <Button size="sm" onClick={() => setLocation(`/payment/${tx.id}`)}>Pay Now</Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="text-center py-12 text-muted-foreground bg-card border border-border rounded-xl">
              No transactions found.
            </div>
          )}
        </TabsContent>

        <TabsContent value="invoices" className="space-y-4">
          {invLoading ? (
            <div className="flex justify-center p-8"><Loader2 className="w-6 h-6 animate-spin text-orange-500" /></div>
          ) : invoices.length > 0 ? (
            invoices.map(inv => (
              <Card key={inv.id} className="bg-card border-border">
                <CardContent className="p-4 sm:p-6 flex items-center justify-between gap-4">
                  <div>
                    <div className="font-bold text-white">{inv.invoiceNumber}</div>
                    <div className="text-sm text-muted-foreground">
                      {format(new Date(inv.createdAt), 'MMM dd, yyyy')}
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="font-bold">${inv.amount.toFixed(2)}</div>
                      <Badge variant="outline" className={`mt-1 capitalize ${getStatusColor(inv.status)}`}>
                        {inv.status}
                      </Badge>
                    </div>
                    <Button variant="outline" size="icon" onClick={() => setLocation(`/invoice/${inv.id}`)}>
                      <ExternalLink className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="text-center py-12 text-muted-foreground bg-card border border-border rounded-xl">
              No invoices found.
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
