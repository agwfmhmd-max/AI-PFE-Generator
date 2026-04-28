import React, { useEffect, useRef } from "react";
import type { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useGetMe, getGetMeQueryKey, useUpdateMyProfile } from "@workspace/api-client-react";
import { UpdateMyProfileBody } from "@workspace/api-zod";

type UpdateMyProfileValues = z.infer<typeof UpdateMyProfileBody>;
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Save } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

export default function Profile() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: me, isLoading: meLoading } = useGetMe({ query: { queryKey: getGetMeQueryKey() } });
  
  const updateProfile = useUpdateMyProfile();

  const form = useForm<UpdateMyProfileValues>({
    resolver: zodResolver(UpdateMyProfileBody),
    defaultValues: {
      fullName: "",
      registrationNumber: "",
      whatsappNumber: "",
    },
  });

  const initializedRef = useRef(false);

  useEffect(() => {
    if (me?.profile && !initializedRef.current) {
      form.reset({
        fullName: me.profile.fullName || "",
        registrationNumber: me.profile.registrationNumber || "",
        whatsappNumber: me.profile.whatsappNumber || "",
      });
      initializedRef.current = true;
    }
  }, [me, form]);

  const onSubmit = (data: UpdateMyProfileValues) => {
    updateProfile.mutate(
      { data },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
          toast({
            title: "Profil mis à jour",
            description: "Vos informations ont été enregistrées avec succès.",
          });
        },
        onError: (err) => {
          toast({
            variant: "destructive",
            title: "Erreur",
            description: err.data?.error || "Une erreur est survenue lors de la mise à jour.",
          });
        },
      }
    );
  };

  if (meLoading) {
    return (
      <div className="container mx-auto p-4 md:p-8 max-w-2xl flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 md:p-8 max-w-2xl animate-in fade-in duration-500">
      <div className="mb-8">
        <h1 className="text-3xl font-serif font-bold text-foreground">Mon Profil</h1>
        <p className="text-muted-foreground mt-1">
          Complétez vos informations pour pouvoir générer votre PFE.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Informations Étudiant</CardTitle>
          <CardDescription>
            Ces informations apparaîtront sur votre PFE généré.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="fullName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nom et Prénom</FormLabel>
                    <FormControl>
                      <Input placeholder="Ex: Mohamed Ould Ahmed" {...field} />
                    </FormControl>
                    <FormDescription>
                      Tel qu'il apparaîtra sur la page de garde.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="registrationNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Matricule Étudiant (NNE)</FormLabel>
                    <FormControl>
                      <Input placeholder="Ex: 198273" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="whatsappNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Numéro WhatsApp</FormLabel>
                    <FormControl>
                      <Input placeholder="Ex: +222 4X XX XX XX" {...field} />
                    </FormControl>
                    <FormDescription>
                      Pour vous notifier de la validation de votre paiement.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button type="submit" disabled={updateProfile.isPending} className="w-full sm:w-auto">
                {updateProfile.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Save className="mr-2 h-4 w-4" />
                )}
                Enregistrer les modifications
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
