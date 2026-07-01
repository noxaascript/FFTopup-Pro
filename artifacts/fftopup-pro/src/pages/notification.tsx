import { useListNotifications } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bell, Info, CheckCircle, AlertTriangle } from "lucide-react";
import { format } from "date-fns";

export default function Notification() {
  const { data: notifRes, isLoading } = useListNotifications({ params: { limit: 50 } });
  const notifications = notifRes?.data || [];

  const getIcon = (type: string) => {
    switch (type) {
      case 'system': return <Info className="w-5 h-5 text-blue-500" />;
      case 'promo': return <Bell className="w-5 h-5 text-orange-500" />;
      case 'transaction': return <CheckCircle className="w-5 h-5 text-green-500" />;
      default: return <Bell className="w-5 h-5 text-gray-400" />;
    }
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-white flex items-center gap-3">
          <Bell className="w-8 h-8 text-orange-500" />
          Notifications
        </h1>
        <Button variant="outline" size="sm">Mark All Read</Button>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-muted-foreground">Loading...</div>
      ) : (
        <div className="space-y-4">
          {notifications.map((notif: any) => (
            <Card key={notif.id} className={`bg-card border-border ${notif.read ? 'opacity-70' : 'border-l-4 border-l-orange-500'}`}>
              <CardContent className="p-4 flex gap-4">
                <div className="mt-1">{getIcon(notif.type)}</div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className={`font-bold ${notif.read ? 'text-white/80' : 'text-white'}`}>{notif.title}</h3>
                    <span className="text-xs text-muted-foreground">{format(new Date(notif.createdAt), 'MMM dd, HH:mm')}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">{notif.message}</p>
                  {notif.linkUrl && (
                    <Button variant="link" asChild className="p-0 h-auto mt-2 text-orange-500">
                      <Link href={notif.linkUrl}>View Details</Link>
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
          {notifications.length === 0 && (
            <div className="text-center py-16 bg-card border border-border rounded-xl">
              <Bell className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">You have no notifications yet.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
