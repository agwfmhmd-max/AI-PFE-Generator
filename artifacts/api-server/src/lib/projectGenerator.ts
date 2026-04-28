import { getAnthropic, CLAUDE_MODEL } from "./anthropic";
import type {
  ProjectChapter,
  ProjectPlanSection,
  ProjectSlide,
} from "@workspace/db";

export interface GeneratedProject {
  title: string;
  problematique: string;
  plan: ProjectPlanSection[];
  introduction: string;
  conclusion: string;
  chapters: ProjectChapter[];
  implementationDetails: string;
  slides: ProjectSlide[];
}

const SPECIALTY_LABELS: Record<string, string> = {
  BA: "Banque Assurance",
  FC: "Finance Comptabilité",
  IG: "Informatique de Gestion",
  TCM: "Techniques de Commercialisation et de Marketing",
  GRH: "Gestion des Ressources Humaines",
  SAE: "Secrétariat et Assistanat de Direction",
  DI: "Développement Informatique",
  RT: "Réseaux et Télécommunications",
};

function specialtyLabel(code: string): string {
  return SPECIALTY_LABELS[code] || code;
}

const SYSTEM_PROMPT = `Tu es un expert académique spécialisé dans la rédaction de Projets de Fin d'Études (PFE) pour les étudiants techniciens supérieurs en Mauritanie. Tu rédiges TOUJOURS en français professionnel et académique. Le contexte est mauritanien et africain (entreprises locales, PME mauritaniennes, économie de Nouakchott, secteur informel, défis spécifiques de la région). Tu dois produire un PFE complet, riche, structuré et exploitable.

Tu réponds STRICTEMENT en JSON valide, sans aucun texte avant ou après le JSON, sans markdown, sans backticks. Le JSON doit suivre exactement la structure demandée.`;

function buildUserPrompt(
  specialty: string,
  ideaDescription: string,
): string {
  const idea = ideaDescription.trim();
  return `Génère un Projet de Fin d'Études (PFE) complet pour un étudiant en spécialité "${specialtyLabel(specialty)}" (${specialty}).

${idea ? `IDÉE FOURNIE PAR L'ÉTUDIANT :\n${idea}\n\nUtilise cette idée comme base.` : "L'étudiant n'a pas proposé d'idée. Choisis un sujet PFE original, pertinent pour le contexte mauritanien, et adapté à la spécialité."}

Le PFE doit comporter les éléments suivants en JSON STRICT :

{
  "title": "Titre clair et professionnel du PFE (max 25 mots)",
  "problematique": "Texte de 200-350 mots présentant la problématique : contexte mauritanien/africain, enjeux spécifiques, questions de recherche, objectifs.",
  "plan": [
    { "title": "Chapitre 1 : ...", "items": ["1.1. Sous-section...", "1.2. Sous-section...", "1.3. Sous-section..."] },
    { "title": "Chapitre 2 : ...", "items": ["2.1. ...", "2.2. ...", "2.3. ..."] },
    { "title": "Chapitre 3 : ...", "items": ["3.1. ...", "3.2. ...", "3.3. ..."] }
  ],
  "introduction": "Introduction générale du PFE (250-400 mots) : contexte, justification, objectifs, méthodologie, annonce du plan.",
  "conclusion": "Conclusion générale (200-350 mots) : synthèse des résultats, contributions, limites, perspectives.",
  "chapters": [
    { "title": "Chapitre 1 : ...", "content": "Contenu détaillé d'au moins 700 mots avec sous-titres en gras (utilise **gras**), paragraphes développés, exemples concrets mauritaniens/africains, références aux PME locales si pertinent." },
    { "title": "Chapitre 2 : ...", "content": "Contenu détaillé d'au moins 700 mots..." },
    { "title": "Chapitre 3 : ...", "content": "Contenu détaillé d'au moins 700 mots..." }
  ],
  "implementationDetails": "Détails de mise en œuvre (300-500 mots) : étapes pratiques, outils utilisés, méthodes, indicateurs de succès. Pour les filières techniques (IG, DI, RT), inclure architecture, technologies, schémas explicatifs textuels.",
  "slides": [
    { "title": "Page de garde", "bullets": ["Titre du PFE", "Spécialité : ${specialtyLabel(specialty)}", "Présenté par : [Nom de l'étudiant]", "Encadrant : [Nom de l'encadrant]", "Année universitaire 2025-2026"] },
    { "title": "Plan de la présentation", "bullets": ["Introduction", "Problématique et objectifs", "État de l'art / Cadre théorique", "Méthodologie", "Résultats", "Conclusion et perspectives"] },
    { "title": "Introduction", "bullets": ["Point clé 1", "Point clé 2", "Point clé 3", "Point clé 4"] },
    { "title": "Problématique", "bullets": ["Question 1", "Question 2", "Objectif principal", "Objectifs spécifiques"] },
    { "title": "Cadre théorique", "bullets": ["Concept clé 1", "Concept clé 2", "Concept clé 3", "Modèle ou théorie utilisée"] },
    { "title": "Méthodologie", "bullets": ["Approche choisie", "Outils utilisés", "Population/échantillon", "Étapes de la recherche"] },
    { "title": "Résultats principaux", "bullets": ["Résultat 1", "Résultat 2", "Résultat 3", "Implication pratique"] },
    { "title": "Discussion", "bullets": ["Analyse des résultats", "Comparaison avec la littérature", "Forces de l'étude", "Limites identifiées"] },
    { "title": "Conclusion", "bullets": ["Synthèse", "Contributions", "Recommandations", "Perspectives futures"] },
    { "title": "Merci de votre attention", "bullets": ["Questions ?", "Contact : [WhatsApp]"] }
  ]
}

EXIGENCES :
- Tout en français impeccable, registre académique, sans fautes.
- Le contenu doit être SUBSTANTIEL et exploitable directement dans un mémoire.
- Adapter la terminologie à la spécialité ${specialty}.
- Contextualiser systématiquement : entreprises mauritaniennes, secteur bancaire local (BMI, GBM, BNM, Société Générale Mauritanie), opérateurs télécoms (Mauritel, Mattel, Chinguitel), institutions publiques, PME, contexte économique africain.
- Pour les filières techniques, mentionner technologies réelles (Java, Python, React, MySQL, Cisco, etc. selon la spécialité).
- Réponds UNIQUEMENT avec le JSON, sans aucun autre texte.`;
}

function extractJson(text: string): string {
  let t = text.trim();
  if (t.startsWith("```")) {
    t = t.replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/i, "");
  }
  const firstBrace = t.indexOf("{");
  const lastBrace = t.lastIndexOf("}");
  if (firstBrace >= 0 && lastBrace > firstBrace) {
    return t.slice(firstBrace, lastBrace + 1);
  }
  return t;
}

export async function generateProjectContent(
  specialty: string,
  ideaDescription: string,
): Promise<GeneratedProject> {
  const anthropic = getAnthropic();
  const message = await anthropic.messages.create({
    model: CLAUDE_MODEL,
    max_tokens: 16000,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: buildUserPrompt(specialty, ideaDescription),
      },
    ],
  });

  const block = message.content[0];
  if (!block || block.type !== "text") {
    throw new Error("La génération AI n'a pas retourné de texte");
  }
  const jsonText = extractJson(block.text);
  let parsed: GeneratedProject;
  try {
    parsed = JSON.parse(jsonText) as GeneratedProject;
  } catch (e) {
    throw new Error(
      `Réponse AI non parsable en JSON: ${e instanceof Error ? e.message : String(e)}`,
    );
  }
  if (
    !parsed.title ||
    !parsed.problematique ||
    !Array.isArray(parsed.plan) ||
    !parsed.introduction ||
    !parsed.conclusion ||
    !Array.isArray(parsed.chapters) ||
    !Array.isArray(parsed.slides)
  ) {
    throw new Error("Réponse AI incomplète, structure invalide");
  }
  parsed.implementationDetails = parsed.implementationDetails || "";
  return parsed;
}
