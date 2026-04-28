import PptxGenJS from "pptxgenjs";
import type { Project } from "@workspace/db";

export interface PptxStudentInfo {
  fullName: string;
  whatsappNumber: string;
  specialtyLabel: string;
}

export async function buildProjectPptx(
  project: Project,
  student: PptxStudentInfo,
): Promise<Buffer> {
  const pres = new PptxGenJS();
  pres.layout = "LAYOUT_WIDE";
  pres.title = project.title;
  pres.author = student.fullName;
  pres.subject = `PFE — ${student.specialtyLabel}`;

  const PRIMARY = "1E40AF";
  const ACCENT = "0EA5E9";
  const DARK = "0F172A";
  const LIGHT = "F8FAFC";

  for (const slide of project.slides) {
    const s = pres.addSlide();
    s.background = { color: LIGHT };

    // Header bar
    s.addShape(pres.ShapeType.rect, {
      x: 0,
      y: 0,
      w: "100%",
      h: 0.5,
      fill: { color: PRIMARY },
    });
    s.addShape(pres.ShapeType.rect, {
      x: 0,
      y: 0.5,
      w: "100%",
      h: 0.05,
      fill: { color: ACCENT },
    });

    s.addText(slide.title, {
      x: 0.5,
      y: 0.9,
      w: "92%",
      h: 0.9,
      fontSize: 30,
      bold: true,
      color: PRIMARY,
      fontFace: "Calibri",
    });

    const bulletText = slide.bullets.map((b) => ({
      text: b,
      options: {
        bullet: { type: "bullet" as const },
        fontSize: 18,
        color: DARK,
        paraSpaceAfter: 8,
      },
    }));
    s.addText(bulletText, {
      x: 0.7,
      y: 1.9,
      w: "88%",
      h: 4.8,
      fontFace: "Calibri",
      valign: "top",
    });

    // Footer
    s.addText(`${student.fullName} — ${student.specialtyLabel}`, {
      x: 0.5,
      y: 7.0,
      w: "92%",
      h: 0.3,
      fontSize: 10,
      color: "64748B",
      align: "left",
      fontFace: "Calibri",
    });
  }

  const data = (await pres.write({ outputType: "nodebuffer" })) as Buffer;
  return data;
}
