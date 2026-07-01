import { useListNews } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { Newspaper } from "lucide-react";

export default function NewsList() {
  const { data: newsRes, isLoading } = useListNews({ params: { limit: 20 } });
  const news = newsRes?.data || [];

  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl">
      <h1 className="text-4xl font-bold text-white mb-8 flex items-center gap-3">
        <Newspaper className="w-8 h-8 text-orange-500" />
        Latest News & Updates
      </h1>

      {isLoading ? (
        <div className="text-center py-12 text-muted-foreground">Loading news...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {news.map(item => (
            <Link key={item.id} href={`/news/${item.id}`}>
              <Card className="bg-card border-border hover:border-orange-500/50 transition-colors h-full flex flex-col group cursor-pointer overflow-hidden">
                {item.imageUrl ? (
                  <div className="h-48 w-full overflow-hidden">
                    <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  </div>
                ) : (
                  <div className="h-48 w-full bg-white/5 flex items-center justify-center">
                    <Newspaper className="w-12 h-12 text-white/20" />
                  </div>
                )}
                <CardContent className="p-6 flex-1 flex flex-col">
                  <div className="flex items-center justify-between mb-3">
                    <Badge className="bg-orange-500 hover:bg-orange-600">{item.category}</Badge>
                    <span className="text-xs text-muted-foreground">{format(new Date(item.createdAt), 'MMM dd, yyyy')}</span>
                  </div>
                  <h2 className="text-xl font-bold text-white mb-2 line-clamp-2 group-hover:text-orange-400 transition-colors">{item.title}</h2>
                  <p className="text-muted-foreground text-sm line-clamp-3 mb-4 flex-1">{item.excerpt || "Click to read full article..."}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
          {news.length === 0 && (
            <div className="col-span-full text-center py-12 text-muted-foreground bg-card border border-border rounded-xl">No news found.</div>
          )}
        </div>
      )}
    </div>
  );
}
