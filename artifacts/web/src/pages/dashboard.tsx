import React from "react";
import { Link } from "wouter";
import { useGetMe, getGetMeQueryKey, useListMyProjects, getListMyProjectsQueryKey, useListMyNotifications, getListMyNotificationsQueryKey, useListMyPaymentRequests, getListMyPaymentRequestsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertCircle, CheckCircle2, Clock, FileText, PlusCircle, ArrowRight, Bell } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { data: me, isLoading: meLoading } = useGetMe({ query: { queryKey: getGetMeQueryKey() } });
  const { data: projects, isLoading: projectsLoading } = useListMyProjects({ query: { queryKey: getListMyProjectsQueryKey() } });
  const { data: payments, isLoading: paymentsLoading } = useListMyPaymentRequests({ query: { queryKey: getListMyPaymentRequestsQueryKey() } });
  const { data: notifications, isLoading: notifsLoading } = useListMyNotifications({ query: { queryKey: getListMyNotificationsQueryKey() } });

  const loading = meLoading || projectsLoading || paymentsLoading || notifsLoading;

  if (loading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <Skeleton className="h-10 w-1/3" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  const hasApprovedPayment = payments?.some(p => p.status === "approved" && p.consumed === 0);
  const pendingPayment = payments?.some(p => p.status === "pending");
  const recentProjects = projects?.slice(0, 3) || [];
  const unreadNotifications = notifications?.filter(n => !n.read).slice(0, 3) || [];

  return (
    <div className="container mx-auto p-4 md:p-8 space-y-8 max-w-6xl animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-foreground">
            Bonjour, {me?.profile?.fullName || me?.user?.firstName || "Étudiant"}
          </h1>
          <p className="text-muted-foreground mt-1">
            Bienvenue sur votre espace de travail.
          </p>
        </div>
        {hasApprovedPayment && (
          <Button asChild className="shrink-0 shadow-sm">
            <Link href="/payments">Générer un PFE</Link>
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className={!me?.profileComplete ? "border-destructive/50 bg-destructive/5" : ""}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              Profil
              {me?.profileComplete ? <CheckCircle2 className="h-4 w-4 text-green-500" /> : <AlertCircle className="h-4 w-4 text-destructive" />}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold mb-2">
              {me?.profileComplete ? "Complet" : "Incomplet"}
            </div>
            {!me?.profileComplete && (
              <Button variant="link" asChild className="p-0 h-auto text-destructive">
                <Link href="/profile">Compléter mon profil <ArrowRight className="ml-1 h-3 w-3" /></Link>
              </Button>
            )}
          </CardContent>
        </Card>

        <Card className={hasApprovedPayment ? "border-primary/50 bg-primary/5" : ""}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              Paiement
              {hasApprovedPayment ? <CheckCircle2 className="h-4 w-4 text-primary" /> : pendingPayment ? <Clock className="h-4 w-4 text-orange-500" /> : null}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold mb-2">
              {hasApprovedPayment ? "1 crédit PFE" : pendingPayment ? "En attente" : "Aucun crédit"}
            </div>
            {!hasApprovedPayment && !pendingPayment && (
              <Button variant="link" asChild className="p-0 h-auto">
                <Link href="/payment">Acheter un crédit <ArrowRight className="ml-1 h-3 w-3" /></Link>
              </Button>
            )}
            {hasApprovedPayment && (
              <Button variant="link" asChild className="p-0 h-auto text-primary">
                <Link href="/payments">Utiliser maintenant <ArrowRight className="ml-1 h-3 w-3" /></Link>
              </Button>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Projets générés
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold mb-2">
              {projects?.length || 0}
            </div>
            {projects && projects.length > 0 && (
              <Button variant="link" asChild className="p-0 h-auto text-muted-foreground hover:text-foreground">
                <Link href="/projects">Voir tous <ArrowRight className="ml-1 h-3 w-3" /></Link>
              </Button>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-serif font-bold">Mes PFEs Récents</h2>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/projects">Voir tout</Link>
            </Button>
          </div>
          
          {recentProjects.length === 0 ? (
            <Card className="bg-muted/30 border-dashed">
              <CardContent className="flex flex-col items-center justify-center p-10 text-center">
                <FileText className="h-10 w-10 text-muted-foreground mb-4 opacity-20" />
                <p className="text-muted-foreground font-medium">Aucun projet généré pour le moment.</p>
                <p className="text-sm text-muted-foreground mt-1">Effectuez un paiement pour commencer.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {recentProjects.map((project) => (
                <Link key={project.id} href={`/projects/${project.id}`}>
                  <Card className="hover:border-primary/50 transition-colors cursor-pointer group">
                    <CardContent className="p-5 flex items-start gap-4">
                      <div className="h-10 w-10 rounded-md bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                        <FileText className="h-5 w-5 text-primary group-hover:text-primary-foreground" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold truncate">{project.title}</p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                          <span className="bg-muted px-2 py-0.5 rounded">{project.specialty}</span>
                          <span>•</span>
                          <span>{format(new Date(project.createdAt), "dd MMMM yyyy", { locale: fr })}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-serif font-bold">Notifications</h2>
            {unreadNotifications.length > 0 && (
              <Button variant="ghost" size="sm" asChild>
                <Link href="/notifications">Tout marquer comme lu</Link>
              </Button>
            )}
          </div>

          {unreadNotifications.length === 0 ? (
            <Card className="bg-muted/30 border-dashed">
              <CardContent className="flex flex-col items-center justify-center p-10 text-center">
                <Bell className="h-10 w-10 text-muted-foreground mb-4 opacity-20" />
                <p className="text-muted-foreground">Vous êtes à jour !</p>
                <p className="text-sm text-muted-foreground mt-1">Aucune nouvelle notification.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-3">
              {unreadNotifications.map((notif) => (
                <Card key={notif.id} className="bg-primary/5 border-primary/20">
                  <CardContent className="p-4 flex gap-3">
                    <div className="h-2 w-2 rounded-full bg-primary mt-2 shrink-0" />
                    <div>
                      <p className="font-medium text-sm">{notif.title}</p>
                      <p className="text-sm text-muted-foreground mt-0.5">{notif.message}</p>
                      <p className="text-xs text-muted-foreground mt-2 opacity-70">
                        {format(new Date(notif.createdAt), "dd MMM à HH:mm", { locale: fr })}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
