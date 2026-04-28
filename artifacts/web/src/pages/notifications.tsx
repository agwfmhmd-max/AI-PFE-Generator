import React from "react";
import { useListMyNotifications, getListMyNotificationsQueryKey, useMarkNotificationRead, useMarkAllNotificationsRead } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bell, Check, Loader2, CreditCard, FileText, CheckCircle2, XCircle } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { useQueryClient } from "@tanstack/react-query";

export default function Notifications() {
  const queryClient = useQueryClient();
  const { data: notifications, isLoading } = useListMyNotifications({ query: { queryKey: getListMyNotificationsQueryKey() } });
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();

  const handleMarkRead = (id: number) => {
    markRead.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListMyNotificationsQueryKey() });
      }
    });
  };

  const handleMarkAllRead = () => {
    markAllRead.mutate(undefined, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListMyNotificationsQueryKey() });
      }
    });
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-4 md:p-8 max-w-3xl flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const unreadCount = notifications?.filter(n => !n.read).length || 0;

  const getIcon = (type: string) => {
    switch (type) {
      case "payment_approved": return <CheckCircle2 className="h-5 w-5 text-green-500" />;
      case "payment_rejected": return <XCircle className="h-5 w-5 text-destructive" />;
      case "project_ready": return <FileText className="h-5 w-5 text-primary" />;
      default: return <Bell className="h-5 w-5 text-muted-foreground" />;
    }
  };

  return (
    <div className="container mx-auto p-4 md:p-8 max-w-3xl animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-serif font-bold text-foreground">Notifications</h1>
          <p className="text-muted-foreground mt-1">
            Restez informé de l'état de vos demandes.
          </p>
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" onClick={handleMarkAllRead} disabled={markAllRead.isPending}>
            {markAllRead.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Check className="mr-2 h-4 w-4" />}
            Tout marquer comme lu
          </Button>
        )}
      </div>

      {!notifications || notifications.length === 0 ? (
        <Card className="bg-muted/20 border-dashed">
          <CardContent className="flex flex-col items-center justify-center p-12 text-center">
            <div className="h-16 w-16 bg-muted rounded-full flex items-center justify-center mb-4">
              <Bell className="h-8 w-8 text-muted-foreground/50" />
            </div>
            <h3 className="text-lg font-bold mb-2">Aucune notification</h3>
            <p className="text-muted-foreground">
              Vous n'avez aucune notification pour le moment.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3">
          {notifications.map((notif) => (
            <Card key={notif.id} className={`transition-colors ${notif.read ? 'bg-background opacity-75' : 'bg-primary/5 border-primary/20'}`}>
              <CardContent className="p-4 sm:p-6 flex gap-4">
                <div className="shrink-0 mt-1">
                  {getIcon(notif.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start gap-2 mb-1">
                    <p className={`font-semibold ${notif.read ? 'text-muted-foreground' : 'text-foreground'}`}>
                      {notif.title}
                    </p>
                    <span className="text-xs text-muted-foreground whitespace-nowrap">
                      {format(new Date(notif.createdAt), "dd MMM à HH:mm", { locale: fr })}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {notif.message}
                  </p>
                </div>
                {!notif.read && (
                  <div className="shrink-0 flex items-center">
                    <Button variant="ghost" size="icon" onClick={() => handleMarkRead(notif.id)} className="h-8 w-8 text-muted-foreground hover:text-primary">
                      <Check className="h-4 w-4" />
                      <span className="sr-only">Marquer comme lu</span>
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
