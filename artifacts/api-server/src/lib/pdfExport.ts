import PDFDocument from "pdfkit";
import type { Project } from "@workspace/db";

export interface PdfStudentInfo {
  fullName: string;
  registrationNumber: string;
  whatsappNumber: string;
  specialtyLabel: string;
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

export function specialtyLabel(code: string): string {
  return SPECIALTY_LABELS[code] || code;
}

function writeRichParagraph(doc: PDFKit.PDFDocument, text: string) {
  // Renders text with **bold** segments. Splits paragraphs on blank lines.
  const paragraphs = text.split(/\n{2,}/);
  for (const para of paragraphs) {
    const segments = para.split(/(\*\*[^*]+\*\*)/g).filter((s) => s.length > 0);
    for (let i = 0; i < segments.length; i++) {
      const seg = segments[i];
      const isLast = i === segments.length - 1;
      if (seg.startsWith("**") && seg.endsWith("**")) {
        doc.font("Helvetica-Bold").text(seg.slice(2, -2), {
          continued: !isLast,
          align: "justify",
        });
      } else {
        doc.font("Helvetica").text(seg, {
          continued: !isLast,
          align: "justify",
        });
      }
    }
    doc.moveDown(0.6);
  }
}

export function buildProjectPdf(
  project: Project,
  student: PdfStudentInfo,
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    const doc = new PDFDocument({
      size: "A4",
      margins: { top: 60, bottom: 60, left: 60, right: 60 },
      info: {
        Title: project.title,
        Author: student.fullName,
        Subject: `PFE — ${student.specialtyLabel}`,
      },
    });

    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    // Cover page
    doc.font("Helvetica-Bold").fontSize(14);
    doc.text("RÉPUBLIQUE ISLAMIQUE DE MAURITANIE", { align: "center" });
    doc.fontSize(11).text("Honneur — Fraternité — Justice", { align: "center" });
    doc.moveDown(0.3);
    doc.text("MINISTÈRE DE L'ENSEIGNEMENT SUPÉRIEUR", { align: "center" });
    doc.text("ET DE LA RECHERCHE SCIENTIFIQUE", { align: "center" });
    doc.moveDown(2);

    doc.fontSize(13).text("PROJET DE FIN D'ÉTUDES", { align: "center" });
    doc.font("Helvetica").fontSize(11).text(
      `Spécialité : ${student.specialtyLabel}`,
      { align: "center" },
    );
    doc.moveDown(3);

    doc.font("Helvetica-Bold").fontSize(20).text(project.title, {
      align: "center",
    });
    doc.moveDown(4);

    doc.font("Helvetica").fontSize(11);
    doc.text(`Présenté par : ${student.fullName}`, { align: "left" });
    doc.text(`Numéro d'inscription : ${student.registrationNumber}`);
    doc.text(`Contact WhatsApp : ${student.whatsappNumber}`);
    doc.moveDown(2);
    doc.text("Encadrant : ............................................");
    doc.moveDown(2);
    doc.text("Année universitaire : 2025 — 2026", { align: "center" });

    // Plan / Sommaire
    doc.addPage();
    doc.font("Helvetica-Bold").fontSize(18).text("SOMMAIRE", { align: "center" });
    doc.moveDown(1);
    doc.font("Helvetica").fontSize(12);
    doc.text("Introduction générale");
    doc.moveDown(0.3);
    for (const section of project.plan) {
      doc.font("Helvetica-Bold").fontSize(12).text(section.title);
      doc.font("Helvetica").fontSize(11);
      for (const item of section.items) {
        doc.text(`    ${item}`);
      }
      doc.moveDown(0.4);
    }
    doc.font("Helvetica").fontSize(12);
    doc.text("Conclusion générale");

    // Problématique
    doc.addPage();
    doc.font("Helvetica-Bold").fontSize(16).text("PROBLÉMATIQUE");
    doc.moveDown(0.6);
    doc.font("Helvetica").fontSize(11);
    writeRichParagraph(doc, project.problematique);

    // Introduction
    doc.addPage();
    doc.font("Helvetica-Bold").fontSize(16).text("INTRODUCTION GÉNÉRALE");
    doc.moveDown(0.6);
    doc.font("Helvetica").fontSize(11);
    writeRichParagraph(doc, project.introduction);

    // Chapitres
    for (const chapter of project.chapters) {
      doc.addPage();
      doc.font("Helvetica-Bold").fontSize(16).text(chapter.title);
      doc.moveDown(0.6);
      doc.font("Helvetica").fontSize(11);
      writeRichParagraph(doc, chapter.content);
    }

    // Implementation
    if (project.implementationDetails) {
      doc.addPage();
      doc.font("Helvetica-Bold").fontSize(16).text("MISE EN ŒUVRE");
      doc.moveDown(0.6);
      doc.font("Helvetica").fontSize(11);
      writeRichParagraph(doc, project.implementationDetails);
    }

    // Conclusion
    doc.addPage();
    doc.font("Helvetica-Bold").fontSize(16).text("CONCLUSION GÉNÉRALE");
    doc.moveDown(0.6);
    doc.font("Helvetica").fontSize(11);
    writeRichParagraph(doc, project.conclusion);

    doc.end();
  });
}
