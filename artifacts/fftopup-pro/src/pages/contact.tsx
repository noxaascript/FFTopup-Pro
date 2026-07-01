import { Card, CardContent } from "@/components/ui/card";
import { Mail, MapPin, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function Contact() {
  return (
    <div className="container mx-auto px-4 py-16 max-w-4xl">
      <h1 className="text-3xl font-bold text-white mb-8 text-center">Contact Us</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-white">Get in Touch</h2>
          <p className="text-muted-foreground">Have questions or need assistance? We're here to help.</p>
          
          <div className="space-y-4">
            <div className="flex items-center gap-4 text-muted-foreground">
              <div className="w-10 h-10 rounded-full bg-orange-500/20 flex items-center justify-center text-orange-500">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-white">Email</div>
                <div>support@fftopup.pro</div>
              </div>
            </div>
            
            <div className="flex items-center gap-4 text-muted-foreground">
              <div className="w-10 h-10 rounded-full bg-orange-500/20 flex items-center justify-center text-orange-500">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-white">Phone</div>
                <div>+1 (555) 123-4567</div>
              </div>
            </div>
            
            <div className="flex items-center gap-4 text-muted-foreground">
              <div className="w-10 h-10 rounded-full bg-orange-500/20 flex items-center justify-center text-orange-500">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-white">Address</div>
                <div>123 Gaming Street, CA 94103</div>
              </div>
            </div>
          </div>
        </div>

        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
              <div>
                <label className="text-sm font-medium mb-1 block">Name</label>
                <Input placeholder="Your Name" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Email</label>
                <Input type="email" placeholder="your@email.com" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Subject</label>
                <Input placeholder="How can we help?" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Message</label>
                <Textarea placeholder="Describe your issue..." className="min-h-[120px]" />
              </div>
              <Button className="w-full bg-orange-500 hover:bg-orange-600 text-white">Send Message</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
