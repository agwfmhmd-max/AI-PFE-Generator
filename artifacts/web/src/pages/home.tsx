import React from "react";
import { Link } from "wouter";
import { useAuth } from "@workspace/replit-auth-web";
import { Button } from "@/components/ui/button";
import { BookOpen, CheckCircle, Upload, Zap, FileText } from "lucide-react";
import { SPECIALTIES } from "@/lib/constants";

export default function Home() {
  const { isAuthenticated, login } = useAuth();

  if (isAuthenticated) {
    window.location.href = "/dashboard";
    return null;
  }

  return (
    <div className="min-h-screen bg-background flex flex-col font-sans">
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-serif font-bold text-xl text-primary">
            <BookOpen className="h-6 w-6" />
            AI PFE Generator
          </div>
          <Button onClick={login} variant="default" className="font-medium">
            Se connecter avec Replit
          </Button>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="py-20 md:py-32 px-4">
          <div className="container mx-auto max-w-4xl text-center space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-primary/10 text-primary hover:bg-primary/20">
              Spécialement conçu pour les étudiants BTS/DUT en Mauritanie
            </div>
            <h1 className="text-4xl md:text-6xl font-serif font-bold tracking-tight text-foreground">
              Générez votre Projet de Fin d'Études en quelques clics
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Un accompagnement académique sérieux et structuré pour rédiger votre PFE. 
              Obtenez un document complet, de la problématique à la présentation PowerPoint.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Button size="lg" onClick={login} className="w-full sm:w-auto text-lg h-14 px-8">
                Commencer maintenant
              </Button>
              <div className="text-sm text-muted-foreground font-medium flex items-center gap-2">
                <span className="bg-muted px-3 py-1 rounded-md">Tarif unique : 10 000 MRO</span>
              </div>
            </div>
          </div>
        </section>

        {/* Steps Section */}
        <section className="py-20 bg-muted/30 px-4">
          <div className="container mx-auto max-w-5xl">
            <h2 className="text-3xl font-serif font-bold text-center mb-12">Comment ça marche ?</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              {[
                { icon: <CheckCircle className="h-8 w-8 text-primary" />, title: "1. Inscription", desc: "Créez votre compte et complétez votre profil étudiant." },
                { icon: <Upload className="h-8 w-8 text-primary" />, title: "2. Paiement", desc: "Soumettez votre reçu de paiement de 10 000 MRO." },
                { icon: <CheckCircle className="h-8 w-8 text-primary" />, title: "3. Validation", desc: "Notre équipe valide votre paiement rapidement." },
                { icon: <Zap className="h-8 w-8 text-primary" />, title: "4. Génération IA", desc: "Générez votre PFE complet en quelques secondes." },
              ].map((step, i) => (
                <div key={i} className="flex flex-col items-center text-center space-y-4 p-6 bg-card rounded-xl border shadow-sm">
                  <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center">
                    {step.icon}
                  </div>
                  <h3 className="font-bold text-lg">{step.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Specialties Section */}
        <section className="py-20 px-4">
          <div className="container mx-auto max-w-4xl text-center">
            <h2 className="text-3xl font-serif font-bold mb-12">Spécialités prises en charge</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-left">
              {Object.entries(SPECIALTIES).map(([code, label]) => (
                <div key={code} className="flex items-center gap-3 p-4 rounded-lg border bg-card hover:border-primary/50 transition-colors">
                  <FileText className="h-5 w-5 text-primary/70" />
                  <span className="font-medium text-sm">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="py-8 border-t bg-muted/20">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} AI PFE Generator. Nouakchott, Mauritanie. Tous droits réservés.</p>
        </div>
      </footer>
    </div>
  );
}
