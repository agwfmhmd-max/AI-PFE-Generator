import React from "react";
import { Link } from "wouter";
import { useListMyProjects, getListMyProjectsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, FileText, ArrowRight, Calendar, Bookmark } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { SPECIALTIES } from "@/lib/constants";

export default function Projects() {
  const { data: projects, isLoading } = useListMyProjects({ query: { queryKey: getListMyProjectsQueryKey() } });

  if (isLoading) {
    return (
      <div className="container mx-auto p-4 md:p-8 max-w-5xl flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 md:p-8 max-w-5xl animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-serif font-bold text-foreground">Mes Projets de Fin d'Études</h1>
          <p className="text-muted-foreground mt-1">
            Consultez et téléchargez vos PFEs générés.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/payments">Générer un nouveau</Link>
        </Button>
      </div>

      {!projects || projects.length === 0 ? (
        <Card className="bg-muted/20 border-dashed">
          <CardContent className="flex flex-col items-center justify-center p-12 text-center">
            <div className="h-20 w-20 bg-primary/10 rounded-2xl flex items-center justify-center mb-6">
              <FileText className="h-10 w-10 text-primary" />
            </div>
            <h3 className="text-xl font-serif font-bold mb-2">Votre bibliothèque est vide</h3>
            <p className="text-muted-foreground max-w-md mx-auto mb-8">
              Une fois que vous aurez généré un projet depuis un paiement validé, il apparaîtra ici.
            </p>
            <Button asChild size="lg">
              <Link href="/payments">Aller aux paiements</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <Link key={project.id} href={`/projects/${project.id}`}>
              <Card className="h-full hover:border-primary/50 transition-colors cursor-pointer group flex flex-col shadow-sm hover:shadow-md">
                <CardContent className="p-6 flex-1 flex flex-col">
                  <div className="flex justify-between items-start mb-4">
                    <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                      <FileText className="h-6 w-6 text-primary group-hover:text-primary-foreground" />
                    </div>
                    <div className="bg-muted px-2.5 py-1 rounded text-xs font-medium text-muted-foreground flex items-center gap-1">
                      <Bookmark className="h-3 w-3" />
                      {project.specialty}
                    </div>
                  </div>
                  
                  <h3 className="font-bold text-lg mb-2 line-clamp-3 group-hover:text-primary transition-colors">
                    {project.title}
                  </h3>
                  
                  <div className="mt-auto pt-6 flex items-center justify-between text-sm text-muted-foreground">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="h-4 w-4" />
                      <span>{format(new Date(project.createdAt), "dd MMM yyyy", { locale: fr })}</span>
                    </div>
                    <ArrowRight className="h-4 w-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-primary" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
