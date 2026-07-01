import { Card, CardContent } from "@/components/ui/card";
import { MessageSquare, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function Support() {
  return (
    <div className="container mx-auto px-4 py-16 max-w-4xl">
      <h1 className="text-3xl font-bold text-white mb-8 text-center">Support Center</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <Card className="bg-card border-border hover:border-orange-500/50 transition-colors">
            <CardContent className="p-6 flex items-start gap-4">
              <div className="w-12 h-12 bg-orange-500/20 rounded-full flex items-center justify-center text-orange-500 shrink-0">
                <MessageSquare className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-white mb-1">Live Chat</h3>
                <p className="text-sm text-muted-foreground mb-4">Chat with our support agents instantly.</p>
                <Button variant="outline" className="w-full">Start Chat</Button>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-card border-border hover:border-orange-500/50 transition-colors">
            <CardContent className="p-6 flex items-start gap-4">
              <div className="w-12 h-12 bg-orange-500/20 rounded-full flex items-center justify-center text-orange-500 shrink-0">
                <Mail className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-white mb-1">Email Support</h3>
                <p className="text-sm text-muted-foreground mb-4">Send us an email for non-urgent queries.</p>
                <Button variant="outline" className="w-full">support@fftopup.pro</Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <h2 className="text-xl font-bold text-white mb-4">Submit a Ticket</h2>
            <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
              <div>
                <label className="text-sm font-medium mb-1 block">Invoice ID (Optional)</label>
                <Input placeholder="INV-123456" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Subject</label>
                <Input placeholder="Brief summary of your issue" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Description</label>
                <Textarea placeholder="Please provide details..." className="min-h-[120px]" />
              </div>
              <Button className="w-full bg-orange-500 hover:bg-orange-600 text-white">Submit Ticket</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
