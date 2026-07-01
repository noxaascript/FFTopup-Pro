import { useListPromos } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { Gift, Clock } from "lucide-react";

export default function Promo() {
  const { data: promosRes, isLoading } = useListPromos({ query: { enabled: true } });
  const promos = promosRes?.data || [];

  return (
    <div className="container mx-auto px-4 py-12 max-w-6xl">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-black text-white flex items-center justify-center gap-3 mb-4">
          <Gift className="w-10 h-10 text-orange-500" />
          Active Promotions
        </h1>
        <p className="text-muted-foreground">Don't miss out on these limited time offers.</p>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-muted-foreground">Loading promos...</div>
      ) : promos.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {promos.map(promo => (
            <Card key={promo.id} className="bg-card border-border hover:border-orange-500/50 transition-colors h-full flex flex-col group overflow-hidden">
              <div className="h-48 w-full bg-gradient-to-br from-orange-500/20 to-red-600/20 relative">
                {promo.imageUrl && (
                  <img src={promo.imageUrl} alt={promo.title} className="w-full h-full object-cover mix-blend-overlay" />
                )}
                <div className="absolute top-4 right-4">
                  <Badge className="bg-red-500 hover:bg-red-600 text-sm py-1 px-3">- {promo.discountValue}{promo.discountType === 'percentage' ? '%' : '$'}</Badge>
                </div>
              </div>
              <CardContent className="p-6 flex-1 flex flex-col">
                <h2 className="text-xl font-bold text-white mb-2">{promo.title}</h2>
                <p className="text-muted-foreground text-sm flex-1 mb-4">{promo.description}</p>
                
                {promo.endDate && (
                  <div className="flex items-center gap-2 text-sm text-orange-400 bg-orange-500/10 p-2 rounded mb-4">
                    <Clock className="w-4 h-4" />
                    Ends: {format(new Date(promo.endDate), 'MMM dd, yyyy')}
                  </div>
                )}
                
                <Button asChild className="w-full bg-orange-500 hover:bg-orange-600 text-white">
                  <Link href="/topup">Top Up Now</Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-card border border-border rounded-xl">
          <Gift className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">No active promos right now</h3>
          <p className="text-muted-foreground">Check back later for new offers and discounts.</p>
        </div>
      )}
    </div>
  );
}
