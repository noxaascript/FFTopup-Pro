import { useListBanners, useGetFeaturedProducts, useListPromos, useListNews } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Zap, ShieldCheck, HeadphonesIcon, Tag, Gem } from "lucide-react";
import useEmblaCarousel from "embla-carousel-react";
import { useEffect } from "react";

export default function Home() {
  const { data: banners = [] } = useListBanners();
  const { data: products = [] } = useGetFeaturedProducts();
  const { data: promos = [] } = useListPromos();
  const { data: newsRes } = useListNews({ limit: 3 });
  const news = newsRes?.data || [];

  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });

  useEffect(() => {
    if (!emblaApi) return;
    const autoplay = setInterval(() => {
      emblaApi.scrollNext();
    }, 5000);
    return () => clearInterval(autoplay);
  }, [emblaApi]);

  return (
    <div className="w-full pb-16">
      {/* Hero Banner */}
      <section className="relative w-full h-[300px] md:h-[500px] overflow-hidden" ref={emblaRef}>
        <div className="flex h-full">
          {banners.length > 0 ? banners.map((banner: (typeof banners)[0]) => (
            <div key={banner.id} className="relative flex-[0_0_100%] h-full">
              <img src={banner.imageUrl || ""} alt={banner.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/60 flex items-center justify-center p-8">
                <div className="text-center max-w-2xl">
                  <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">{banner.title}</h1>
                  {banner.subtitle && <p className="text-lg md:text-xl text-white/80 mb-8">{banner.subtitle}</p>}
                  {banner.linkUrl && (
                    <Button asChild className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-6 text-lg rounded-full">
                      <Link href={banner.linkUrl}>Top Up Now</Link>
                    </Button>
                  )}
                </div>
              </div>
            </div>
          )) : (
            <div className="relative flex-[0_0_100%] h-full bg-gradient-to-r from-orange-500 to-red-600 flex items-center justify-center">
              <div className="text-center">
                <h1 className="text-5xl font-bold text-white mb-4">FFTopup Pro</h1>
                <p className="text-xl text-white/90 mb-8">The fastest way to top up your diamonds</p>
                <Button asChild size="lg" variant="secondary"><Link href="/topup">Start Topping Up</Link></Button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Featured Packages */}
      <section className="container mx-auto px-4 py-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold text-white">Top Up Diamonds</h2>
          <Button asChild variant="outline"><Link href="/topup">View All</Link></Button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {products.map((product) => (
            <Card key={product.id} className="bg-card border-border hover:border-orange-500/50 transition-all hover:scale-105 overflow-hidden group">
              <CardContent className="p-6 text-center relative">
                {product.badge && <Badge className="absolute top-2 right-2 bg-orange-500">{product.badge}</Badge>}
                <Gem className="w-16 h-16 text-cyan-400 mx-auto mb-4 group-hover:text-orange-500 transition-colors" />
                <h3 className="font-bold text-lg text-white mb-1">{product.name}</h3>
                <p className="text-sm text-muted-foreground mb-4">{product.diamonds} Diamonds {product.bonusDiamonds ? `+ ${product.bonusDiamonds} Bonus` : ''}</p>
                <div className="text-xl font-bold text-orange-400 mb-4">${product.price.toFixed(2)}</div>
                <Button asChild className="w-full bg-white/10 hover:bg-orange-500 text-white"><Link href="/topup">Select</Link></Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Stats */}
      <section className="bg-card/50 border-y border-border py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-orange-500 mb-2">50K+</div>
              <div className="text-muted-foreground">Active Users</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-orange-500 mb-2">500K+</div>
              <div className="text-muted-foreground">Transactions</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-orange-500 mb-2">99.9%</div>
              <div className="text-muted-foreground">Success Rate</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-orange-500 mb-2">&lt; 1m</div>
              <div className="text-muted-foreground">Avg Delivery</div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="container mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-white text-center mb-12">Why Choose Us</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="text-center p-6 rounded-xl bg-card border border-border">
            <Zap className="w-12 h-12 text-orange-500 mx-auto mb-4" />
            <h3 className="font-bold text-lg mb-2">Lightning Fast</h3>
            <p className="text-sm text-muted-foreground">Instant delivery within seconds</p>
          </div>
          <div className="text-center p-6 rounded-xl bg-card border border-border">
            <ShieldCheck className="w-12 h-12 text-orange-500 mx-auto mb-4" />
            <h3 className="font-bold text-lg mb-2">Bank-Level Security</h3>
            <p className="text-sm text-muted-foreground">100% safe and secure payments</p>
          </div>
          <div className="text-center p-6 rounded-xl bg-card border border-border">
            <HeadphonesIcon className="w-12 h-12 text-orange-500 mx-auto mb-4" />
            <h3 className="font-bold text-lg mb-2">24/7 Support</h3>
            <p className="text-sm text-muted-foreground">We are here to help anytime</p>
          </div>
          <div className="text-center p-6 rounded-xl bg-card border border-border">
            <Tag className="w-12 h-12 text-orange-500 mx-auto mb-4" />
            <h3 className="font-bold text-lg mb-2">Best Price</h3>
            <p className="text-sm text-muted-foreground">Competitive pricing globally</p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-4 py-16">
        <div className="bg-gradient-to-r from-orange-600 to-red-600 rounded-2xl p-12 text-center relative overflow-hidden">
          <div className="relative z-10">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Ready to Top Up?</h2>
            <p className="text-white/80 mb-8 max-w-xl mx-auto">Get your Free Fire diamonds instantly and dominate the battlefield.</p>
            <Button asChild size="lg" className="bg-white text-orange-600 hover:bg-white/90 rounded-full px-8 py-6 text-lg"><Link href="/topup">Top Up Now</Link></Button>
          </div>
        </div>
      </section>
    </div>
  );
}
