import React from "react";
import { Link } from "wouter";
import { useAuth } from "@workspace/replit-auth-web";
import { Button } from "@/components/ui/button";
import {
  GraduationCap,
  CheckCircle,
  Upload,
  Zap,
  FileText,
  ShieldCheck,
  Sparkles,
  Presentation,
} from "lucide-react";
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
            <GraduationCap className="h-6 w-6" />
            Mon PFE
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/admin/login"
              className="text-sm text-muted-foreground hover:text-primary px-3 py-2"
            >
              Espace administrateur
            </Link>
            <Button onClick={login} variant="default" className="font-medium">
              Se connecter
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="py-20 md:py-28 px-4 bg-gradient-to-b from-primary/5 to-background">
          <div className="container mx-auto max-w-4xl text-center space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="inline-flex items-center gap-2 rounded-full border bg-primary/10 px-4 py-1.5 text-xs font-semibold text-primary">
              <Sparkles className="h-3.5 w-3.5" />
              Spécialement conçu pour les BTS / DUT en Mauritanie
            </div>
            <h1 className="text-4xl md:text-6xl font-serif font-bold tracking-tight text-foreground">
              Votre Projet de Fin d'Études,{" "}
              <span className="text-primary">généré et structuré</span> par
              l'intelligence artificielle.
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Mon PFE rédige pour vous un mémoire complet, professionnel et
              adapté au contexte mauritanien : problématique, plan, chapitres
              détaillés, et présentation PowerPoint prête à soutenir.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Button
                size="lg"
                onClick={login}
                className="w-full sm:w-auto text-lg h-14 px-8"
              >
                Commencer maintenant
              </Button>
              <div className="text-sm text-muted-foreground font-medium flex items-center gap-2">
                <span className="bg-muted px-3 py-1.5 rounded-md">
                  Tarif unique : <strong>10 000 MRO</strong>
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Steps */}
        <section className="py-20 px-4">
          <div className="container mx-auto max-w-5xl">
            <h2 className="text-3xl font-serif font-bold text-center mb-12">
              Comment ça marche ?
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {[
                {
                  icon: <CheckCircle className="h-7 w-7 text-primary" />,
                  title: "1. Inscription",
                  desc: "Créez votre compte et complétez votre profil étudiant.",
                },
                {
                  icon: <Upload className="h-7 w-7 text-primary" />,
                  title: "2. Sondage et paiement",
                  desc: "Répondez aux questions sur votre projet et envoyez la preuve de paiement.",
                },
                {
                  icon: <ShieldCheck className="h-7 w-7 text-primary" />,
                  title: "3. Validation",
                  desc: "Notre équipe vérifie votre paiement manuellement, en quelques heures.",
                },
                {
                  icon: <Zap className="h-7 w-7 text-primary" />,
                  title: "4. Génération IA",
                  desc: "Recevez instantanément votre PFE complet et votre PowerPoint.",
                },
              ].map((step, i) => (
                <div
                  key={i}
                  className="flex flex-col items-center text-center space-y-4 p-6 bg-card rounded-xl border shadow-sm hover:shadow-md hover:border-primary/30 transition-all"
                >
                  <div className="h-14 w-14 bg-primary/10 rounded-full flex items-center justify-center">
                    {step.icon}
                  </div>
                  <h3 className="font-bold text-lg">{step.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* What you get */}
        <section className="py-20 bg-muted/30 px-4">
          <div className="container mx-auto max-w-5xl">
            <h2 className="text-3xl font-serif font-bold text-center mb-12">
              Ce que vous recevez
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  icon: <FileText className="h-6 w-6 text-primary" />,
                  title: "Mémoire complet",
                  desc: "Introduction, problématique, plan, chapitres détaillés, conclusion. Plus de 10 000 mots de contenu académique.",
                },
                {
                  icon: <Presentation className="h-6 w-6 text-primary" />,
                  title: "PowerPoint professionnel",
                  desc: "Une présentation structurée avec couverture, sections, animations et footer numéroté, prête pour la soutenance.",
                },
                {
                  icon: <Sparkles className="h-6 w-6 text-primary" />,
                  title: "Adapté au contexte local",
                  desc: "Exemples mauritaniens, entreprises locales (Mauritel, BMI, GBM), terminologie de votre spécialité.",
                },
              ].map((f, i) => (
                <div
                  key={i}
                  className="flex flex-col gap-3 p-6 bg-card rounded-xl border"
                >
                  <div className="h-12 w-12 bg-primary/10 rounded-lg flex items-center justify-center">
                    {f.icon}
                  </div>
                  <h3 className="font-bold text-lg">{f.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {f.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Specialties */}
        <section className="py-20 px-4">
          <div className="container mx-auto max-w-4xl text-center">
            <h2 className="text-3xl font-serif font-bold mb-4">
              Spécialités prises en charge
            </h2>
            <p className="text-muted-foreground mb-12">
              Toutes les filières BTS / DUT mauritaniennes sont couvertes.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-left">
              {Object.entries(SPECIALTIES).map(([code, label]) => (
                <div
                  key={code}
                  className="flex items-center gap-3 p-4 rounded-lg border bg-card hover:border-primary/50 hover:bg-primary/5 transition-colors"
                >
                  <div className="h-9 w-9 rounded-md bg-primary/10 flex items-center justify-center">
                    <span className="text-xs font-bold text-primary">
                      {code}
                    </span>
                  </div>
                  <span className="font-medium text-sm">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-16 px-4">
          <div className="container mx-auto max-w-3xl text-center bg-primary text-primary-foreground rounded-2xl p-10 md:p-14 shadow-lg">
            <h2 className="text-3xl md:text-4xl font-serif font-bold mb-4">
              Prêt à finaliser votre PFE ?
            </h2>
            <p className="text-primary-foreground/80 mb-8 text-lg">
              Rejoignez les étudiants mauritaniens qui font confiance à Mon PFE.
            </p>
            <Button
              size="lg"
              onClick={login}
              variant="secondary"
              className="text-lg h-14 px-8"
            >
              Créer mon compte
            </Button>
          </div>
        </section>
      </main>

      <footer className="py-8 border-t bg-muted/20">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>
            &copy; {new Date().getFullYear()} Mon PFE. Nouakchott, Mauritanie.
            Tous droits réservés.
          </p>
        </div>
      </footer>
    </div>
  );
}
