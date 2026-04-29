import React, { useState } from "react";
import type { z } from "zod";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  useCreatePaymentRequest,
  getListMyPaymentRequestsQueryKey,
} from "@workspace/api-client-react";
import { CreatePaymentRequestBody } from "@workspace/api-zod";

type CreatePaymentRequestValues = z.infer<typeof CreatePaymentRequestBody>;
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { ObjectUploader } from "@workspace/object-storage-web";
import {
  Loader2,
  Upload,
  FileImage,
  CheckCircle2,
  ArrowRight,
  ClipboardList,
  Wallet,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { SPECIALTIES, PAYMENT_METHODS } from "@/lib/constants";

export default function PaymentRequest() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createPayment = useCreatePaymentRequest();
  const [proofPath, setProofPath] = useState<string | null>(null);

  const form = useForm<CreatePaymentRequestValues>({
    resolver: zodResolver(CreatePaymentRequestBody),
    defaultValues: {
      specialty: undefined,
      paymentMethod: undefined,
      ideaDescription: "",
      proofPath: "",
      institutionName: "",
      academicYear: "",
      supervisorName: "",
      targetAudience: "",
      objectives: "",
      preferredTechnologies: "",
      durationMonths: 3,
    },
  });

  const onSubmit = (data: CreatePaymentRequestValues) => {
    if (!data.proofPath) {
      form.setError("proofPath", {
        type: "manual",
        message: "Veuillez téléverser le reçu de paiement.",
      });
      return;
    }

    createPayment.mutate(
      { data },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: getListMyPaymentRequestsQueryKey(),
          });
          toast({
            title: "Demande soumise",
            description:
              "Votre dossier a été envoyé pour validation. Vous recevrez une notification dès qu'il aura été traité.",
          });
          setLocation("/payments");
        },
        onError: (err) => {
          toast({
            variant: "destructive",
            title: "Erreur",
            description:
              err.data?.error ||
              "Une erreur est survenue lors de la soumission.",
          });
        },
      },
    );
  };

  return (
    <div className="container mx-auto p-4 md:p-8 max-w-3xl animate-in fade-in duration-500">
      <div className="mb-8">
        <h1 className="text-3xl font-serif font-bold text-foreground">
          Nouveau dossier PFE
        </h1>
        <p className="text-muted-foreground mt-1">
          Remplissez le sondage, payez les 10 000 MRO et téléversez votre reçu.
          Une fois validé, vous pourrez générer votre PFE.
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          {/* Sondage section */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <ClipboardList className="h-5 w-5 text-primary" />
                <CardTitle>Sondage — informations sur votre PFE</CardTitle>
              </div>
              <CardDescription>
                Toutes ces réponses sont obligatoires. Elles permettent à l'IA
                de générer un mémoire personnalisé et adapté à votre situation.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <FormField
                control={form.control}
                name="specialty"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Spécialité *</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionnez votre spécialité" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {Object.entries(SPECIALTIES).map(([code, label]) => (
                          <SelectItem key={code} value={code}>
                            {label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="institutionName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Établissement / Université *</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="ex: ISCAE Nouakchott"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="academicYear"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Année universitaire *</FormLabel>
                      <FormControl>
                        <Input placeholder="ex: 2025-2026" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="supervisorName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nom de l'encadrant *</FormLabel>
                      <FormControl>
                        <Input placeholder="ex: Mr. Mohamed Ould Ahmed" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="durationMonths"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Durée prévue du projet *</FormLabel>
                      <Select
                        onValueChange={(v) => field.onChange(Number(v))}
                        defaultValue={String(field.value)}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {[1, 2, 3, 4, 5, 6, 8, 10, 12].map((n) => (
                            <SelectItem key={n} value={String(n)}>
                              {n} mois
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="targetAudience"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Public cible / bénéficiaires *</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="ex: PME mauritaniennes, étudiants, agents bancaires…"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      À qui s'adresse votre projet ?
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="objectives"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Objectifs principaux du projet *</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Ex: Améliorer la gestion des stocks, automatiser le suivi clients, analyser le marché bancaire mauritanien…"
                        className="min-h-[110px] resize-none"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Décrivez en quelques phrases ce que votre PFE doit
                      accomplir (10 caractères minimum).
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="preferredTechnologies"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Technologies / outils préférés (facultatif)
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="ex: Python, MySQL, Excel, SPSS, Cisco Packet Tracer…"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Laissez vide si vous voulez que l'IA choisisse à votre
                      place.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="ideaDescription"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Idée / sujet de PFE (facultatif)
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Si vous avez déjà un sujet précis ou une entreprise d'accueil, décrivez-le ici. Sinon, l'IA proposera un sujet adapté."
                        className="min-h-[100px] resize-none"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Payment instructions */}
          <Card className="border-primary/20 bg-primary/5">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-2">
                <Wallet className="h-5 w-5 text-primary" />
                <CardTitle className="text-lg">
                  Instructions de paiement
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-3xl font-bold text-primary">10 000 MRO</div>
              <p className="text-sm text-foreground">
                Effectuez le transfert sur le numéro :{" "}
                <strong className="text-base">2047996</strong>
              </p>
              <div className="flex items-start gap-2 text-sm text-muted-foreground bg-background p-3 rounded-md border">
                <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
                <p>
                  Une fois le transfert effectué, capturez l'écran de
                  confirmation (reçu) et téléversez-le ci-dessous.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Payment method + proof */}
          <Card>
            <CardHeader>
              <CardTitle>Preuve de paiement</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <FormField
                control={form.control}
                name="paymentMethod"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Méthode utilisée *</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionnez l'application" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {Object.entries(PAYMENT_METHODS).map(
                          ([code, label]) => (
                            <SelectItem key={code} value={code}>
                              {label}
                            </SelectItem>
                          ),
                        )}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="proofPath"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Reçu (image ou PDF) *</FormLabel>
                    <div className="mt-2">
                      {!proofPath ? (
                        <ObjectUploader
                          maxNumberOfFiles={1}
                          maxFileSize={5 * 1024 * 1024}
                          buttonClassName="w-full flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-lg bg-muted/20 hover:bg-muted/50 hover:border-primary/50 transition-colors"
                          onGetUploadParameters={async (file) => {
                            const res = await fetch(
                              "/api/storage/uploads/request-url",
                              {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({
                                  name: file.name,
                                  size: file.size,
                                  contentType:
                                    file.type || "application/octet-stream",
                                }),
                              },
                            );
                            const data = await res.json();
                            return {
                              method: "PUT",
                              url: data.uploadURL,
                              headers: {
                                "Content-Type":
                                  file.type || "application/octet-stream",
                              },
                            };
                          }}
                          onComplete={(result) => {
                            if (
                              result.successful &&
                              result.successful.length > 0
                            ) {
                              const uploadUrl =
                                result.successful[0].uploadURL;
                              if (uploadUrl) {
                                const fakePath = `/objects/uploads/${Date.now()}-${result.successful[0].name}`;
                                setProofPath(fakePath);
                                field.onChange(fakePath);
                              }
                            }
                          }}
                        >
                          <Upload className="h-8 w-8 text-muted-foreground mb-3" />
                          <span className="font-medium text-foreground">
                            Cliquez pour téléverser le reçu
                          </span>
                          <span className="text-sm text-muted-foreground mt-1">
                            JPEG, PNG ou PDF (max 5 Mo)
                          </span>
                        </ObjectUploader>
                      ) : (
                        <div className="flex items-center justify-between p-4 border rounded-lg bg-card">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 bg-primary/10 rounded flex items-center justify-center">
                              <FileImage className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                              <p className="font-medium text-sm">
                                Reçu téléversé avec succès
                              </p>
                              <p className="text-xs text-muted-foreground">
                                Prêt pour la soumission
                              </p>
                            </div>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setProofPath(null);
                              field.onChange("");
                            }}
                          >
                            Modifier
                          </Button>
                        </div>
                      )}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter className="bg-muted/20 py-4 border-t">
              <Button
                type="submit"
                disabled={createPayment.isPending}
                className="w-full sm:w-auto ml-auto"
              >
                {createPayment.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <ArrowRight className="mr-2 h-4 w-4" />
                )}
                Soumettre pour validation
              </Button>
            </CardFooter>
          </Card>
        </form>
      </Form>
    </div>
  );
}
