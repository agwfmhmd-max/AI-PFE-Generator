import React, { useState } from "react";
import { 
  useAdminGetStats, getAdminGetStatsQueryKey, 
  useAdminListPaymentRequests, getAdminListPaymentRequestsQueryKey,
  useAdminApprovePaymentRequest, useAdminRejectPaymentRequest
} from "@workspace/api-client-react";
import { AdminListPaymentRequestsStatus } from "@workspace/api-zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Users, FileText, CreditCard, CheckCircle2, XCircle, Clock, Eye, ExternalLink } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { useQueryClient } from "@tanstack/react-query";
import { SPECIALTIES } from "@/lib/constants";

export default function Admin() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<AdminListPaymentRequestsStatus | "all">("pending");
  
  const { data: stats, isLoading: statsLoading } = useAdminGetStats({ query: { queryKey: getAdminGetStatsQueryKey() } });
  
  const queryParams = statusFilter === "all" ? {} : { status: statusFilter };
  const { data: requests, isLoading: requestsLoading } = useAdminListPaymentRequests(
    queryParams, 
    { query: { queryKey: getAdminListPaymentRequestsQueryKey(queryParams) } }
  );

  const approveMutation = useAdminApprovePaymentRequest();
  const rejectMutation = useAdminRejectPaymentRequest();

  const [reviewDialog, setReviewDialog] = useState<{ isOpen: boolean, reqId: number | null, action: 'approve'|'reject' }>({ isOpen: false, reqId: null, action: 'approve' });
  const [notes, setNotes] = useState("");

  const handleAction = () => {
    if (!reviewDialog.reqId) return;
    
    const mutation = reviewDialog.action === 'approve' ? approveMutation : rejectMutation;
    
    mutation.mutate(
      { id: reviewDialog.reqId, data: { notes } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getAdminListPaymentRequestsQueryKey({ status: statusFilter !== "all" ? statusFilter : undefined }) });
          queryClient.invalidateQueries({ queryKey: getAdminGetStatsQueryKey() });
          toast({
            title: "Succès",
            description: `Le paiement a été ${reviewDialog.action === 'approve' ? 'validé' : 'refusé'}.`,
          });
          setReviewDialog({ isOpen: false, reqId: null, action: 'approve' });
          setNotes("");
        },
        onError: (err) => {
          toast({
            variant: "destructive",
            title: "Erreur",
            description: "Une erreur est survenue lors de l'opération.",
          });
        }
      }
    );
  };

  const getStatusBadge = (status: string) => {
    if (status === "pending") return <Badge variant="secondary" className="bg-orange-100 text-orange-800"><Clock className="mr-1 h-3 w-3" /> En attente</Badge>;
    if (status === "approved") return <Badge className="bg-green-100 text-green-800"><CheckCircle2 className="mr-1 h-3 w-3" /> Validé</Badge>;
    if (status === "rejected") return <Badge variant="destructive"><XCircle className="mr-1 h-3 w-3" /> Refusé</Badge>;
    return <Badge variant="outline">{status}</Badge>;
  };

  if (statsLoading) {
    return (
      <div className="container mx-auto p-4 md:p-8 flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 md:p-8 animate-in fade-in duration-500">
      <div className="mb-8">
        <h1 className="text-3xl font-serif font-bold text-foreground">Administration</h1>
        <p className="text-muted-foreground mt-1">
          Gérez les paiements et suivez l'activité de la plateforme.
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-medium text-muted-foreground">Utilisateurs</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalUsers || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-medium text-muted-foreground">Projets générés</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalProjects || 0}</div>
          </CardContent>
        </Card>
        <Card className="bg-orange-500/5 border-orange-500/20">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-medium text-orange-800 dark:text-orange-300">En attente</CardTitle>
            <Clock className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-700 dark:text-orange-400">{stats?.pending || 0}</div>
          </CardContent>
        </Card>
        <Card className="bg-green-500/5 border-green-500/20">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-medium text-green-800 dark:text-green-300">Validés</CardTitle>
            <CreditCard className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-700 dark:text-green-400">{stats?.approved || 0}</div>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <div className="border-b px-6 py-4 flex items-center justify-between bg-muted/20">
          <h2 className="text-lg font-bold">Demandes de paiement</h2>
          <Tabs value={statusFilter} onValueChange={(v) => setStatusFilter(v as any)} className="w-auto">
            <TabsList>
              <TabsTrigger value="pending">En attente</TabsTrigger>
              <TabsTrigger value="approved">Validés</TabsTrigger>
              <TabsTrigger value="rejected">Refusés</TabsTrigger>
              <TabsTrigger value="all">Tous</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Étudiant</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Spécialité</TableHead>
                <TableHead>Méthode</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {requestsLoading ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center">
                    <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground" />
                  </TableCell>
                </TableRow>
              ) : !requests || requests.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                    Aucune demande trouvée.
                  </TableCell>
                </TableRow>
              ) : (
                requests.map((req) => (
                  <TableRow key={req.id}>
                    <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                      {format(new Date(req.createdAt), "dd/MM/yyyy HH:mm")}
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{req.user.fullName}</div>
                      <div className="text-xs text-muted-foreground">Mat: {req.user.registrationNumber}</div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">{req.user.whatsappNumber}</div>
                      <div className="text-xs text-muted-foreground">{req.user.email}</div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{req.specialty}</Badge>
                    </TableCell>
                    <TableCell className="text-sm">
                      <div className="capitalize">{req.paymentMethod}</div>
                      <a href={`/api/storage${req.proofPath}`} target="_blank" rel="noreferrer" className="text-xs text-primary hover:underline flex items-center mt-1">
                        <Eye className="h-3 w-3 mr-1" /> Voir preuve
                      </a>
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(req.status)}
                    </TableCell>
                    <TableCell className="text-right">
                      {req.status === "pending" ? (
                        <div className="flex justify-end gap-2">
                          <Button size="sm" variant="outline" className="text-destructive hover:bg-destructive hover:text-destructive-foreground" onClick={() => setReviewDialog({ isOpen: true, reqId: req.id, action: 'reject' })}>
                            Refuser
                          </Button>
                          <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white" onClick={() => setReviewDialog({ isOpen: true, reqId: req.id, action: 'approve' })}>
                            Valider
                          </Button>
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">
                          Traité le {req.reviewedAt ? format(new Date(req.reviewedAt), "dd/MM/yy") : "-"}
                        </span>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      <Dialog open={reviewDialog.isOpen} onOpenChange={(o) => !o && setReviewDialog({ ...reviewDialog, isOpen: false })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {reviewDialog.action === 'approve' ? "Valider le paiement" : "Refuser le paiement"}
            </DialogTitle>
            <DialogDescription>
              {reviewDialog.action === 'approve' 
                ? "Vous êtes sur le point d'approuver ce paiement. L'étudiant recevra 1 crédit pour générer son PFE." 
                : "Vous êtes sur le point de refuser ce paiement. L'étudiant en sera notifié."}
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <label className="text-sm font-medium mb-2 block">
              Notes / Motif {reviewDialog.action === 'reject' ? "(requis pour comprendre le refus)" : "(optionnel)"}
            </label>
            <Textarea 
              placeholder={reviewDialog.action === 'reject' ? "Ex: Le reçu est illisible, veuillez le renvoyer." : "Notes internes..."}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReviewDialog({ ...reviewDialog, isOpen: false })}>Annuler</Button>
            <Button 
              variant={reviewDialog.action === 'approve' ? "default" : "destructive"} 
              className={reviewDialog.action === 'approve' ? "bg-green-600 hover:bg-green-700 text-white" : ""}
              onClick={handleAction}
              disabled={approveMutation.isPending || rejectMutation.isPending || (reviewDialog.action === 'reject' && !notes)}
            >
              {(approveMutation.isPending || rejectMutation.isPending) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Confirmer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
