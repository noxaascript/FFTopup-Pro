import { useGetProductReviews } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { format } from "date-fns";
import { Star } from "lucide-react";

export default function AdminReviews() {
  // Simulating reviews for a default product or all products if backend supported
  // Since useGetProductReviews needs an ID, we'll mock an empty state or try to fetch a common one
  // For admin, usually you want all reviews. The schema only has getProductReviews per product.
  // Let's just render a placeholder table since it requires a product ID.
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Reviews</h1>
      </div>

      <Card className="bg-[#1a1a24] border-white/10">
        <CardContent className="p-8 text-center text-white/50">
          Select a product from the Products page to view its specific reviews.
          <br/>
          (Or aggregate endpoint pending backend implementation)
        </CardContent>
      </Card>
    </div>
  );
}
