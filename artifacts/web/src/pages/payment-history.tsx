import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import { useListMyPaymentRequests, getListMyPaymentRequestsQueryKey, useGenerateProject, getListMyProjectsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Loader2, PlusCircle, CreditCard, Clock, CheckCircle2, XCircle, ArrowRight, Info, Search } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { SPECIALTIES } from "@/lib/constants";
import { useQueryClient } from "@tanstack/react-query";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function PaymentHistory() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: payments, isLoading } = useListMyPaymentRequests({ query: { queryKey: getListMyPaymentRequestsQueryKey() } });
  const generateProject = useGenerateProject();

  const [generatingId, setGeneratingId] = useState<number | null>(null);

  const handleGenerate = (id: number) => {
    setGeneratingId(id);
  };

  const confirmGenerate = () => {
    if (!generatingId) return;
    
    generateProject.mutate(
      { data: { paymentRequestId: generatingId } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListMyPaymentRequestsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getListMyProjectsQueryKey() });
          toast({
            title: "Génération en cours",
            description: "Votre PFE est en train d'être généré. Cela peut prendre quelques secondes.",
          });
          setLocation("/projects"); // Redirect to projects list, it will show up there
          setGeneratingId(null);
        },
        onError: (err) => {
          toast({
            variant: "destructive",
            title: "Erreur",
            description: err.data?.error || "La génération a échoué.",
          });
          setGeneratingId(null);
        },
      }
    );
  };

  const getStatusBadge = (status: string, consumed: number) => {
    if (consumed > 0) return <Badge variant="outline" className="bg-muted text-muted-foreground border-transparent">Consommé</Badge>;
    if (status === "pending") return <Badge variant="secondary" className="bg-orange-100 text-orange-800 hover:bg-orange-100 border-transparent dark:bg-orange-900/30 dark:text-orange-300"><Clock className="mr-1 h-3 w-3" /> En attente</Badge>;
    if (status === "approved") return <Badge className="bg-green-100 text-green-800 hover:bg-green-100 border-transparent dark:bg-green-900/30 dark:text-green-300"><CheckCircle2 className="mr-1 h-3 w-3" /> Validé</Badge>;
    if (status === "rejected") return <Badge variant="destructive"><XCircle className="mr-1 h-3 w-3" /> Refusé</Badge>;
    return <Badge variant="outline">{status}</Badge>;
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-4 md:p-8 max-w-4xl flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 md:p-8 max-w-4xl animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-serif font-bold text-foreground">Historique des paiements</h1>
          <p className="text-muted-foreground mt-1">
            Suivez le statut de vos demandes de crédit.
          </p>
        </div>
        <Button asChild>
          <Link href="/payment">
            <PlusCircle className="mr-2 h-4 w-4" />
            Nouveau paiement
          </Link>
        </Button>
      </div>

      {!payments || payments.length === 0 ? (
        <Card className="bg-muted/20 border-dashed">
          <CardContent className="flex flex-col items-center justify-center p-12 text-center">
            <div className="h-16 w-16 bg-muted rounded-full flex items-center justify-center mb-4">
              <CreditCard className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-bold mb-2">Aucun paiement</h3>
            <p className="text-muted-foreground max-w-md mx-auto mb-6">
              Vous n'avez pas encore effectué de demande de paiement. Effectuez-en une pour pouvoir générer votre PFE.
            </p>
            <Button asChild>
              <Link href="/payment">Acheter un crédit</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {payments.map((payment) => (
            <Card key={payment.id} className="overflow-hidden">
              <CardContent className="p-0">
                <div className="flex flex-col md:flex-row md:items-center gap-4 p-6">
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2 mb-2">
                      {getStatusBadge(payment.status, payment.consumed)}
                      <span className="text-sm text-muted-foreground font-medium">
                        {payment.amount.toLocaleString("fr-FR")} MRO
                      </span>
                    </div>
                    <p className="font-semibold text-lg">
                      Spécialité : {SPECIALTIES[payment.specialty as keyof typeof SPECIALTIES] || payment.specialty}
                    </p>
                    <div className="text-sm text-muted-foreground flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
                      <span className="flex items-center"><Clock className="mr-1 h-3 w-3" /> {format(new Date(payment.createdAt), "dd MMM yyyy à HH:mm", { locale: fr })}</span>
                      <span className="hidden sm:inline">•</span>
                      <span>Via {payment.paymentMethod}</span>
                    </div>
                  </div>

                  <div className="flex flex-col items-start md:items-end gap-2 shrink-0">
                    {payment.status === "approved" && payment.consumed === 0 && (
                      <Button onClick={() => handleGenerate(payment.id)} className="w-full md:w-auto shadow-sm">
                        <ArrowRight className="mr-2 h-4 w-4" />
                        Générer mon PFE
                      </Button>
                    )}
                    {payment.status === "rejected" && payment.adminNotes && (
                      <div className="text-sm text-destructive bg-destructive/10 px-3 py-2 rounded flex items-start gap-2 max-w-xs">
                        <Info className="h-4 w-4 mt-0.5 shrink-0" />
                        <span>Motif : {payment.adminNotes}</span>
                      </div>
                    )}
                    {payment.consumed > 0 && (
                      <Button variant="outline" asChild className="w-full md:w-auto text-muted-foreground">
                        <Link href="/projects"><Search className="mr-2 h-4 w-4" /> Voir le projet</Link>
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <AlertDialog open={!!generatingId} onOpenChange={(o) => !o && setGeneratingId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Générer le projet ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action consommera votre crédit. Notre IA va analyser vos informations et générer un document complet. L'opération prendra environ une minute.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={confirmGenerate} disabled={generateProject.isPending}>
              {generateProject.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Confirmer et générer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
