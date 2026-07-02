import { useParams, Link } from "wouter";
import { useGetNews } from "@workspace/api-client-react";
import { getGetNewsQueryKey } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { ArrowLeft, Calendar, User, Eye, Share2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function NewsDetail() {
  const { id } = useParams();
  const { toast } = useToast();
  
  const { data: article, isLoading } = useGetNews(id || "", { 
    query: { 
      enabled: !!id, 
      queryKey: getGetNewsQueryKey(id || "") 
    } 
  });

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast({ title: "Copied!", description: "Link copied to clipboard." });
  };

  if (isLoading) {
    return <div className="text-center py-20 text-muted-foreground">Loading article...</div>;
  }

  if (!article) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold text-white mb-4">Article not found</h2>
        <Button asChild><Link href="/news">Back to News</Link></Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <Button variant="ghost" asChild className="mb-8 text-muted-foreground hover:text-white -ml-4">
        <Link href="/news"><ArrowLeft className="w-4 h-4 mr-2" /> Back to News</Link>
      </Button>

      {article.imageUrl ? (
        <div className="w-full h-[300px] md:h-[400px] rounded-2xl overflow-hidden mb-8">
          <img src={article.imageUrl} alt={article.title} className="w-full h-full object-cover" />
        </div>
      ) : (
        <div className="w-full h-32 bg-white/5 rounded-2xl mb-8" />
      )}

      <div className="flex flex-wrap items-center gap-4 mb-6">
        <Badge className="bg-orange-500 text-sm px-3 py-1">{article.category}</Badge>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Calendar className="w-4 h-4" />
          {format(new Date(article.createdAt), 'MMMM dd, yyyy')}
        </div>
        {article.authorId && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <User className="w-4 h-4" />
            {article.authorId}
          </div>
        )}
        <div className="flex items-center gap-2 text-sm text-muted-foreground ml-auto">
          <Eye className="w-4 h-4" />
          {article.views ?? 0} views
        </div>
      </div>

      <h1 className="text-3xl md:text-5xl font-bold text-white mb-8 leading-tight">{article.title}</h1>

      <div className="prose prose-invert prose-lg max-w-none text-white/80">
        {/* We assume content might be plain text or basic HTML from backend */}
        <div dangerouslySetInnerHTML={{ __html: article.content.replace(/\n/g, '<br/>') }} />
      </div>

      <div className="border-t border-border mt-12 pt-8 flex items-center justify-between">
        <div className="text-muted-foreground">Share this article</div>
        <Button variant="outline" size="sm" onClick={handleShare}>
          <Share2 className="w-4 h-4 mr-2" /> Share Link
        </Button>
      </div>
    </div>
  );
}
