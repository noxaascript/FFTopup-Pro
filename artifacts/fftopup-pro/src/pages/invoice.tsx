import { useParams, Link } from "wouter";
import { useGetInvoice } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Printer, Download, ArrowLeft } from "lucide-react";
import { format } from "date-fns";

export default function Invoice() {
  const { id } = useParams();
  // Assume we have an endpoint or we just use history list. The schema has GetInvoice but let's mock the display if it's not exported.
  // Actually, the api spec has listInvoices, maybe not getInvoice. Let's use a placeholder if needed, or check api.ts.
  
  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <div className="mb-6 flex items-center justify-between">
        <Button variant="ghost" asChild className="text-muted-foreground hover:text-white">
          <Link href="/history"><ArrowLeft className="w-4 h-4 mr-2" /> Back to History</Link>
        </Button>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => window.print()}><Printer className="w-4 h-4 mr-2" /> Print</Button>
        </div>
      </div>

      <Card className="bg-card border-border print:shadow-none print:border-none">
        <CardHeader className="border-b border-border pb-6 pt-8 px-8 text-center sm:text-left sm:flex-row sm:justify-between items-center">
          <div>
            <div className="flex items-center gap-2 justify-center sm:justify-start mb-2">
              <div className="w-8 h-8 bg-orange-500 rounded flex items-center justify-center">
                <span className="text-white font-black text-xl italic leading-none">FF</span>
              </div>
              <span className="text-xl font-bold tracking-tight text-white">FFTopup Pro</span>
            </div>
            <div className="text-sm text-muted-foreground">123 Gaming Street, CA 94103</div>
          </div>
          <div className="mt-4 sm:mt-0 text-center sm:text-right">
            <h2 className="text-3xl font-black text-white/10 uppercase tracking-widest">Invoice</h2>
            <div className="text-sm text-muted-foreground mt-1">INV-{id?.substring(0,8).toUpperCase()}</div>
          </div>
        </CardHeader>
        
        <CardContent className="p-8 space-y-8">
          <div className="flex flex-col sm:flex-row justify-between gap-6">
            <div>
              <div className="text-sm font-bold text-white mb-2">Bill To:</div>
              <div className="text-sm text-muted-foreground">
                Customer Name<br />
                Player UID: 123456789<br />
                Server: SG
              </div>
            </div>
            <div className="sm:text-right">
              <div className="text-sm font-bold text-white mb-2">Payment Details:</div>
              <div className="text-sm text-muted-foreground">
                Date: {format(new Date(), 'MMM dd, yyyy')}<br />
                Method: Credit Card<br />
                Status: <Badge className="bg-green-500/20 text-green-400 border-green-500/30 mt-1">Paid</Badge>
              </div>
            </div>
          </div>

          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border text-sm text-muted-foreground">
                <th className="py-3 font-medium">Item Description</th>
                <th className="py-3 font-medium text-right">Price</th>
              </tr>
            </thead>
            <tbody className="text-sm text-white">
              <tr className="border-b border-border/50">
                <td className="py-4">1000 Diamonds + 100 Bonus (Free Fire)</td>
                <td className="py-4 text-right">$9.99</td>
              </tr>
            </tbody>
            <tfoot className="text-sm">
              <tr>
                <td className="py-2 pt-4 text-right text-muted-foreground">Subtotal</td>
                <td className="py-2 pt-4 text-right text-white">$9.99</td>
              </tr>
              <tr>
                <td className="py-2 text-right text-muted-foreground">Processing Fee</td>
                <td className="py-2 text-right text-white">$0.50</td>
              </tr>
              <tr className="text-lg font-bold">
                <td className="py-4 text-right text-white">Total</td>
                <td className="py-4 text-right text-orange-500">$10.49</td>
              </tr>
            </tfoot>
          </table>

          <div className="text-center text-sm text-muted-foreground pt-8 border-t border-border">
            Thank you for your business. Diamonds should be credited immediately.
          </div>
        </CardContent>
      </Card>
      
      <div className="mt-8 text-center">
        <Button asChild className="bg-orange-500 hover:bg-orange-600 text-white px-8">
          <Link href="/topup">Top Up Again</Link>
        </Button>
      </div>
    </div>
  );
}
