import React, { useState } from "react";
import { useParams, Link } from "wouter";
import { useGetProject, getGetProjectQueryKey, useRegenerateProject } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Download, RefreshCw, ChevronLeft, FileText, Presentation, LayoutList, AlignLeft } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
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
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

// Simple markdown bold renderer
const renderMarkdownBold = (text: string) => {
  if (!text) return null;
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return <strong key={i} className="font-bold text-foreground">{part.slice(2, -2)}</strong>;
        }
        return <span key={i}>{part}</span>;
      })}
    </>
  );
};

export default function ProjectDetail() {
  const { id } = useParams();
  const projectId = parseInt(id || "0", 10);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { data: project, isLoading } = useGetProject(projectId, { 
    query: { enabled: !!projectId, queryKey: getGetProjectQueryKey(projectId) } 
  });
  
  const regenerate = useRegenerateProject();

  const handleRegenerate = () => {
    regenerate.mutate(
      { id: projectId },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetProjectQueryKey(projectId) });
          toast({
            title: "Projet régénéré",
            description: "Votre PFE a été généré à nouveau avec succès.",
          });
        },
        onError: (err) => {
          toast({
            variant: "destructive",
            title: "Erreur",
            description: err.data?.error || "Échec de la régénération.",
          });
        }
      }
    );
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-4 md:p-8 max-w-5xl flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="container mx-auto p-4 md:p-8 max-w-5xl text-center py-20">
        <h1 className="text-2xl font-bold text-destructive mb-4">Projet introuvable</h1>
        <Button asChild variant="outline"><Link href="/projects">Retour aux projets</Link></Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 md:p-8 max-w-5xl animate-in fade-in duration-500 pb-24">
      <Button variant="ghost" asChild className="mb-6 pl-0 text-muted-foreground hover:text-foreground">
        <Link href="/projects"><ChevronLeft className="mr-2 h-4 w-4" /> Retour aux projets</Link>
      </Button>

      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6 mb-8">
        <div className="flex-1">
          <Badge className="mb-3">{project.specialty}</Badge>
          <h1 className="text-3xl md:text-4xl font-serif font-bold text-foreground leading-tight">
            {project.title}
          </h1>
          <p className="text-muted-foreground mt-2">
            Généré le {format(new Date(project.createdAt), "dd MMMM yyyy", { locale: fr })}
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Button asChild variant="default" className="shadow-sm">
            <a href={`/api/projects/${project.id}/download.pdf`} download>
              <Download className="mr-2 h-4 w-4" />
              Télécharger PDF
            </a>
          </Button>
          <Button asChild variant="outline" className="bg-background">
            <a href={`/api/projects/${project.id}/download.pptx`} download>
              <Presentation className="mr-2 h-4 w-4" />
              Présentation PPTX
            </a>
          </Button>
          
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="secondary" className="text-muted-foreground">
                <RefreshCw className="h-4 w-4" />
                <span className="sr-only md:not-sr-only md:ml-2">Régénérer</span>
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Êtes-vous sûr ?</AlertDialogTitle>
                <AlertDialogDescription>
                  Cette action va écraser le contenu actuel avec une nouvelle génération de l'IA. Cette action est irréversible.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Annuler</AlertDialogCancel>
                <AlertDialogAction onClick={handleRegenerate} disabled={regenerate.isPending} className="bg-primary text-primary-foreground">
                  {regenerate.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  Confirmer la régénération
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      <Tabs defaultValue="doc" className="w-full">
        <TabsList className="mb-8 w-full justify-start overflow-x-auto h-auto p-1 bg-muted/50">
          <TabsTrigger value="doc" className="py-2.5 px-4"><FileText className="mr-2 h-4 w-4" /> Document Complet</TabsTrigger>
          <TabsTrigger value="plan" className="py-2.5 px-4"><LayoutList className="mr-2 h-4 w-4" /> Plan Structuré</TabsTrigger>
          <TabsTrigger value="slides" className="py-2.5 px-4"><Presentation className="mr-2 h-4 w-4" /> Aperçu Diapos</TabsTrigger>
        </TabsList>

        <TabsContent value="doc" className="space-y-12 bg-card border rounded-xl p-6 md:p-12 shadow-sm prose prose-slate dark:prose-invert max-w-none">
          {/* Problématique */}
          <section>
            <h2 className="text-2xl font-serif font-bold text-primary border-b pb-2 mb-6">Problématique</h2>
            <div className="text-lg leading-relaxed text-foreground/90 whitespace-pre-wrap">
              {renderMarkdownBold(project.problematique)}
            </div>
          </section>

          {/* Intro */}
          <section>
            <h2 className="text-2xl font-serif font-bold text-primary border-b pb-2 mb-6">Introduction</h2>
            <div className="text-lg leading-relaxed text-foreground/90 whitespace-pre-wrap">
              {renderMarkdownBold(project.introduction)}
            </div>
          </section>

          {/* Chapters */}
          {project.chapters.map((chapter, i) => (
            <section key={i}>
              <h2 className="text-2xl font-serif font-bold text-primary border-b pb-2 mb-6">Chapitre {i + 1} : {chapter.title}</h2>
              <div className="text-lg leading-relaxed text-foreground/90 whitespace-pre-wrap">
                {renderMarkdownBold(chapter.content)}
              </div>
            </section>
          ))}

          {/* Implementation */}
          <section>
            <h2 className="text-2xl font-serif font-bold text-primary border-b pb-2 mb-6">Détails d'Implémentation / Réalisation</h2>
            <div className="text-lg leading-relaxed text-foreground/90 whitespace-pre-wrap">
              {renderMarkdownBold(project.implementationDetails)}
            </div>
          </section>

          {/* Conclusion */}
          <section>
            <h2 className="text-2xl font-serif font-bold text-primary border-b pb-2 mb-6">Conclusion</h2>
            <div className="text-lg leading-relaxed text-foreground/90 whitespace-pre-wrap">
              {renderMarkdownBold(project.conclusion)}
            </div>
          </section>
        </TabsContent>

        <TabsContent value="plan">
          <div className="grid gap-6 md:grid-cols-2">
            {project.plan.map((section, i) => (
              <Card key={i} className="border-primary/10 shadow-sm">
                <CardHeader className="bg-muted/30 pb-3">
                  <CardTitle className="text-lg flex items-start gap-2">
                    <span className="text-primary font-serif">{i + 1}.</span> {section.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-4">
                  <ul className="space-y-3">
                    {section.items.map((item, j) => (
                      <li key={j} className="flex items-start gap-2 text-muted-foreground">
                        <AlignLeft className="h-4 w-4 mt-0.5 shrink-0 text-primary/40" />
                        <span className="leading-snug">{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="slides">
          <div className="grid gap-8">
            {project.slides.map((slide, i) => (
              <Card key={i} className="border-primary/20 overflow-hidden shadow-sm max-w-3xl mx-auto w-full aspect-video bg-gradient-to-br from-card to-muted flex flex-col">
                <CardHeader className="border-b bg-background/50 py-4 px-8">
                  <CardTitle className="text-2xl font-serif text-primary text-center">
                    {slide.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-8 flex-1 flex flex-col justify-center">
                  <ul className="space-y-4 max-w-2xl mx-auto w-full">
                    {slide.bullets.map((bullet, j) => (
                      <li key={j} className="flex items-start gap-3 text-lg">
                        <div className="h-2 w-2 rounded-full bg-primary mt-2.5 shrink-0" />
                        <span className="leading-relaxed">{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
                <div className="py-2 px-6 text-right text-xs text-muted-foreground font-mono bg-background/30 border-t">
                  {i + 1} / {project.slides.length}
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
