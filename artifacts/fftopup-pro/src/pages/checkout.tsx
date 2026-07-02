import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { 
  useListPaymentMethods, 
  useProcessCheckout, 
  useApplyVoucher 
} from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Check, ShieldCheck, Ticket, User, Gem } from "lucide-react";

export default function Checkout() {
  const [location, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [checkoutData, setCheckoutData] = useState<any>(null);
  const [selectedMethod, setSelectedMethod] = useState<string>("");
  const [voucherCode, setVoucherCode] = useState("");
  const [appliedVoucher, setAppliedVoucher] = useState<any>(null);

  const { data: methods = [] } = useListPaymentMethods();
  
  const processCheckoutMutation = useProcessCheckout();
  const applyVoucherMutation = useApplyVoucher();

  useEffect(() => {
    const data = localStorage.getItem("ff_checkout_data");
    if (!data) {
      setLocation("/topup");
      return;
    }
    setCheckoutData(JSON.parse(data));
  }, [setLocation]);

  if (!checkoutData) return null;

  const product = checkoutData.product;
  const player = checkoutData.player;

  const subtotal = product.price;
  const discountAmount = appliedVoucher ? (
    appliedVoucher.discountType === 'percentage' 
      ? (subtotal * appliedVoucher.discountValue / 100)
      : appliedVoucher.discountValue
  ) : 0;
  
  const method = methods.find((m) => m.id === selectedMethod);
  const processingFee = method ? (
    method.processingFeeType === 'percentage'
      ? ((subtotal - discountAmount) * (method.processingFeeValue ?? 0) / 100)
      : (method.processingFeeValue ?? 0)
  ) : 0;
  
  const grandTotal = subtotal - discountAmount + processingFee;

  const handleApplyVoucher = () => {
    if (!voucherCode) return;
    applyVoucherMutation.mutate({ data: { code: voucherCode, amount: subtotal } }, {
      onSuccess: (res) => {
        if (res.valid) {
          setAppliedVoucher(res);
          toast({ title: "Voucher Applied", description: `Discount applied successfully.` });
        } else {
          toast({ title: "Invalid Voucher", description: res.message || "Voucher cannot be applied.", variant: "destructive" });
          setAppliedVoucher(null);
        }
      },
      onError: (err: any) => {
        toast({ title: "Error", description: err?.message || "Failed to apply voucher", variant: "destructive" });
        setAppliedVoucher(null);
      }
    });
  };

  const handlePlaceOrder = () => {
    if (!user) {
      toast({ title: "Login Required", description: "Please login to place an order.", variant: "destructive" });
      setLocation("/login");
      return;
    }
    if (!selectedMethod) {
      toast({ title: "Select Payment", description: "Please select a payment method.", variant: "destructive" });
      return;
    }

    processCheckoutMutation.mutate({ 
      data: { 
        productId: product.id, 
        paymentMethodId: selectedMethod, 
        uid: player.uid, 
        server: player.server, 
        voucherCode: appliedVoucher?.code 
      } 
    }, {
      onSuccess: (res) => {
        toast({ title: "Order Placed", description: "Proceeding to payment..." });
        localStorage.removeItem("ff_checkout_data");
        setLocation(`/payment/${res.id}`); // Assuming transaction id is returned
      },
      onError: (err: any) => {
        toast({ title: "Error", description: err?.message || "Failed to place order", variant: "destructive" });
      }
    });
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-6xl">
      <h1 className="text-3xl font-bold text-white mb-8">Checkout</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <ShieldCheck className="w-5 h-5 text-orange-500" />
                Payment Method
              </CardTitle>
            </CardHeader>
            <CardContent>
              <RadioGroup value={selectedMethod} onValueChange={setSelectedMethod} className="space-y-4">
                {methods.map((m: (typeof methods)[0]) => (
                  <div key={m.id} className={`flex items-center space-x-2 border rounded-lg p-4 cursor-pointer transition-colors ${selectedMethod === m.id ? 'border-orange-500 bg-orange-500/10' : 'border-border hover:border-orange-500/50'}`} onClick={() => setSelectedMethod(m.id)}>
                    <RadioGroupItem value={m.id} id={m.id} className="text-orange-500" />
                    <Label htmlFor={m.id} className="flex-1 cursor-pointer font-medium flex flex-col">
                      <span>{m.name}</span>
                      {m.instructions && <span className="text-xs text-muted-foreground font-normal">{m.instructions}</span>}
                    </Label>
                    <div className="text-sm text-muted-foreground">
                      {(m.processingFeeValue ?? 0) > 0 ? `+${m.processingFeeValue}${m.processingFeeType === 'percentage' ? '%' : '$'} fee` : 'No fee'}
                    </div>
                  </div>
                ))}
              </RadioGroup>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-4 space-y-6">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-xl">Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="bg-white/5 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 font-bold text-white"><Gem className="w-4 h-4 text-cyan-400"/> {product.name}</div>
                  <div className="font-bold text-orange-400">${product.price.toFixed(2)}</div>
                </div>
                <div className="text-sm text-muted-foreground mb-4">{product.diamonds} Diamonds {product.bonusDiamonds ? `+ ${product.bonusDiamonds} Bonus` : ''}</div>
                
                <div className="border-t border-border pt-4 mt-4">
                  <div className="flex items-center gap-2 mb-1">
                    <User className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm text-white font-medium">{player.username}</span>
                  </div>
                  <div className="text-xs text-muted-foreground">UID: {player.uid} | Server: {player.server}</div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex gap-2">
                  <Input 
                    placeholder="Voucher Code" 
                    value={voucherCode} 
                    onChange={(e) => setVoucherCode(e.target.value)}
                    disabled={applyVoucherMutation.isPending || !!appliedVoucher}
                  />
                  <Button 
                    variant={appliedVoucher ? "outline" : "secondary"}
                    onClick={appliedVoucher ? () => { setAppliedVoucher(null); setVoucherCode(""); } : handleApplyVoucher}
                    disabled={applyVoucherMutation.isPending || (!voucherCode && !appliedVoucher)}
                  >
                    {applyVoucherMutation.isPending ? "..." : appliedVoucher ? "Remove" : "Apply"}
                  </Button>
                </div>
                {appliedVoucher && <div className="text-sm text-green-500 flex items-center gap-1"><Check className="w-4 h-4" /> Voucher applied!</div>}
              </div>

              <div className="space-y-2 text-sm border-t border-border pt-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="text-white">${subtotal.toFixed(2)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-green-400">
                    <span>Discount</span>
                    <span>-${discountAmount.toFixed(2)}</span>
                  </div>
                )}
                {processingFee > 0 && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Processing Fee</span>
                    <span className="text-white">${processingFee.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-lg pt-2 border-t border-border">
                  <span className="text-white">Grand Total</span>
                  <span className="text-orange-500">${grandTotal.toFixed(2)}</span>
                </div>
              </div>

              <Button 
                className="w-full bg-orange-500 hover:bg-orange-600 text-white" 
                size="lg"
                onClick={handlePlaceOrder}
                disabled={processCheckoutMutation.isPending || !selectedMethod}
              >
                {processCheckoutMutation.isPending ? "Processing..." : "Place Order"}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
