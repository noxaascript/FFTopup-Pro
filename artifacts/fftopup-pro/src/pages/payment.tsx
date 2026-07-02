import { useLocation, useParams } from "wouter";
import { useListPayments } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Loader2, AlertCircle } from "lucide-react";

export default function Payment() {
  const { id } = useParams(); // this is transactionId
  const [, setLocation] = useLocation();

  // Find the payment associated with this transaction
  const { data: paymentsRes, isLoading } = useListPayments({ limit: 50 });
  
  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
      </div>
    );
  }

  const payment = paymentsRes?.data.find((p) => p.transactionId === id);

  if (!payment) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
        <AlertCircle className="w-12 h-12 text-red-500" />
        <h2 className="text-xl font-bold text-white">Payment Not Found</h2>
        <Button onClick={() => setLocation("/history")}>Go to History</Button>
      </div>
    );
  }

  const handleSimulateConfirm = () => {
    // In a real app, this would redirect to payment gateway
    // Here we simulate redirect back to history or invoice
    setLocation(`/history`);
  };

  return (
    <div className="container mx-auto px-4 py-16 max-w-md">
      <Card className="bg-card border-border">
        <CardHeader className="text-center pb-2">
          <CardTitle className="text-2xl font-bold">Complete Payment</CardTitle>
          <div className="text-muted-foreground text-sm mt-1">Transaction #{id?.substring(0, 8)}</div>
        </CardHeader>
        <CardContent className="space-y-6 pt-4">
          <div className="bg-background rounded-lg p-6 flex flex-col items-center justify-center space-y-2 border border-border">
            <span className="text-sm text-muted-foreground">Amount to Pay</span>
            <span className="text-4xl font-bold text-orange-500">${payment.amount.toFixed(2)}</span>
          </div>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between py-2 border-b border-border">
              <span className="text-muted-foreground">Method</span>
              <span className="font-medium text-white">{payment.methodName}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-border">
              <span className="text-muted-foreground">Status</span>
              <span className="font-medium text-yellow-500 capitalize">{payment.status}</span>
            </div>
            {payment.referenceNumber && (
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">Reference</span>
                <span className="font-medium text-white">{payment.referenceNumber}</span>
              </div>
            )}
            <div className="flex justify-between py-2">
              <span className="text-muted-foreground">Expires At</span>
              <span className="font-medium text-white text-right">
                {payment.expiresAt ? new Date(payment.expiresAt).toLocaleString() : 'N/A'}
              </span>
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-3">
          <Button className="w-full bg-orange-500 hover:bg-orange-600 text-white" size="lg" onClick={handleSimulateConfirm}>
            Simulate Payment Success
          </Button>
          <Button variant="outline" className="w-full" onClick={() => setLocation("/history")}>
            Pay Later (Go to History)
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
