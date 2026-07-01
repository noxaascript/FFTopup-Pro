import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useLocation } from "wouter";
import { useValidateUid, useListCategories, useListProducts } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle2, User, Gem } from "lucide-react";

const uidSchema = z.object({
  uid: z.string().min(4, "UID must be at least 4 digits").regex(/^\d+$/, "Numbers only"),
  server: z.string().min(1, "Please select a server"),
});

export default function TopUp() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const validateMutation = useValidateUid();
  const { data: catRes } = useListCategories();
  
  const [validatedPlayer, setValidatedPlayer] = useState<any>(null);
  const [selectedCat, setSelectedCat] = useState("all");

  const { data: prodRes } = useListProducts({ 
    params: { categoryId: selectedCat === "all" ? undefined : selectedCat, status: 'active', limit: 100 } 
  });

  const categories = catRes || [];
  const products = prodRes?.data || [];

  const form = useForm<z.infer<typeof uidSchema>>({
    resolver: zodResolver(uidSchema),
    defaultValues: { uid: "", server: "SG" },
  });

  const onValidate = (values: z.infer<typeof uidSchema>) => {
    validateMutation.mutate({ data: values }, {
      onSuccess: (res) => {
        if (res.valid) {
          setValidatedPlayer(res);
          toast({ title: "Player Verified", description: `Found player: ${res.username}` });
        } else {
          toast({ title: "Validation Failed", description: "Invalid UID or Server", variant: "destructive" });
        }
      },
      onError: (err: any) => {
        toast({ title: "Error", description: err?.message || "Validation failed", variant: "destructive" });
      }
    });
  };

  const handleSelectProduct = (product: any) => {
    localStorage.setItem("ff_checkout_data", JSON.stringify({
      product,
      player: validatedPlayer
    }));
    setLocation("/checkout");
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-6xl">
      <h1 className="text-3xl font-bold text-white mb-8">Top Up Diamonds</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Step 1: UID Validation */}
        <div className="md:col-span-4 space-y-6">
          <Card className="bg-card border-border">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-8 h-8 rounded-full bg-orange-500 flex items-center justify-center text-white font-bold">1</div>
                <h2 className="text-xl font-bold">Player Details</h2>
              </div>

              {!validatedPlayer ? (
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onValidate)} className="space-y-4">
                    <FormField control={form.control} name="uid" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Player UID</FormLabel>
                        <FormControl><Input placeholder="Enter UID" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="server" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Server</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger><SelectValue placeholder="Select server" /></SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="SG">Singapore (SG)</SelectItem>
                            <SelectItem value="MY">Malaysia (MY)</SelectItem>
                            <SelectItem value="ID">Indonesia (ID)</SelectItem>
                            <SelectItem value="TH">Thailand (TH)</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <Button type="submit" className="w-full bg-orange-500 hover:bg-orange-600 text-white" disabled={validateMutation.isPending}>
                      {validateMutation.isPending ? "Validating..." : "Validate Player"}
                    </Button>
                  </form>
                </Form>
              ) : (
                <div className="bg-white/5 rounded-lg p-4 border border-green-500/30">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center">
                      <User className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-white">{validatedPlayer.username}</h3>
                        <CheckCircle2 className="w-4 h-4 text-green-500" />
                      </div>
                      <p className="text-sm text-muted-foreground">UID: {validatedPlayer.uid}</p>
                      <p className="text-sm text-muted-foreground">Server: {validatedPlayer.server}</p>
                    </div>
                  </div>
                  <Button variant="outline" className="w-full mt-4" onClick={() => setValidatedPlayer(null)}>Change Player</Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Step 2: Select Package */}
        <div className={`md:col-span-8 space-y-6 ${!validatedPlayer ? 'opacity-50 pointer-events-none' : ''}`}>
          <Card className="bg-card border-border">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-8 h-8 rounded-full bg-orange-500 flex items-center justify-center text-white font-bold">2</div>
                <h2 className="text-xl font-bold">Select Package</h2>
              </div>

              <Tabs defaultValue="all" onValueChange={setSelectedCat} className="w-full">
                <TabsList className="mb-6 flex-wrap h-auto bg-transparent gap-2 justify-start">
                  <TabsTrigger value="all" className="data-[state=active]:bg-orange-500 data-[state=active]:text-white">All Packages</TabsTrigger>
                  {categories.map(cat => (
                    <TabsTrigger key={cat.id} value={cat.id} className="data-[state=active]:bg-orange-500 data-[state=active]:text-white">
                      {cat.name}
                    </TabsTrigger>
                  ))}
                </TabsList>

                <TabsContent value={selectedCat} className="mt-0">
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {products.map(prod => (
                      <div key={prod.id} 
                           className="border border-border rounded-xl p-4 cursor-pointer hover:border-orange-500 transition-colors bg-white/5 relative group"
                           onClick={() => validatedPlayer && handleSelectProduct(prod)}>
                        {prod.badge && <Badge className="absolute top-2 right-2 bg-orange-500 pointer-events-none">{prod.badge}</Badge>}
                        <Gem className="w-8 h-8 text-cyan-400 mb-3" />
                        <div className="font-bold text-white">{prod.name}</div>
                        <div className="text-sm text-muted-foreground mb-3">{prod.diamonds} Diamonds {prod.bonusDiamonds ? `+${prod.bonusDiamonds}` : ''}</div>
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-bold text-orange-400">${prod.price.toFixed(2)}</span>
                          {prod.originalPrice && <span className="text-sm text-muted-foreground line-through">${prod.originalPrice.toFixed(2)}</span>}
                        </div>
                      </div>
                    ))}
                    {products.length === 0 && (
                      <div className="col-span-full py-12 text-center text-muted-foreground">No packages found for this category.</div>
                    )}
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
