import PptxGenJS from "pptxgenjs";
import type { Project } from "@workspace/db";

export interface PptxStudentInfo {
  fullName: string;
  whatsappNumber: string;
  specialtyLabel: string;
  institutionName?: string;
  academicYear?: string;
  supervisorName?: string;
}

const PRIMARY = "0F766E";
const PRIMARY_DARK = "115E59";
const ACCENT = "F59E0B";
const DARK = "0F172A";
const LIGHT = "F8FAFC";
const MUTED = "64748B";
const WHITE = "FFFFFF";

function decorateBackground(s: PptxGenJS.Slide, pres: PptxGenJS) {
  s.background = { color: WHITE };
  s.addShape(pres.ShapeType.rect, {
    x: 0, y: 0, w: 0.4, h: "100%",
    fill: { color: PRIMARY },
    line: { color: PRIMARY, width: 0 },
  });
  s.addShape(pres.ShapeType.ellipse, {
    x: 11.5, y: -1.5, w: 3, h: 3,
    fill: { color: PRIMARY, transparency: 88 },
    line: { color: PRIMARY, width: 0 },
  });
  s.addShape(pres.ShapeType.ellipse, {
    x: 12, y: 5.5, w: 2, h: 2,
    fill: { color: ACCENT, transparency: 90 },
    line: { color: ACCENT, width: 0 },
  });
}

function addFooter(
  s: PptxGenJS.Slide,
  pres: PptxGenJS,
  pageNum: number,
  total: number,
  student: PptxStudentInfo,
  projectTitle: string,
) {
  s.addShape(pres.ShapeType.line, {
    x: 0.6, y: 7.05, w: 12.7, h: 0,
    line: { color: PRIMARY, width: 0.75 },
  });
  s.addText(
    [
      { text: "Mon PFE", options: { bold: true, color: PRIMARY } },
      { text: " · ", options: { color: MUTED } },
      { text: projectTitle.length > 60 ? projectTitle.slice(0, 57) + "…" : projectTitle, options: { color: MUTED } },
    ],
    {
      x: 0.6, y: 7.1, w: 9.5, h: 0.3,
      fontSize: 9, fontFace: "Calibri", valign: "middle",
    },
  );
  s.addText(`${pageNum} / ${total}`, {
    x: 11.5, y: 7.1, w: 1.3, h: 0.3,
    fontSize: 9, color: MUTED, fontFace: "Calibri",
    align: "right", valign: "middle",
  });
  s.addText(student.fullName, {
    x: 0.6, y: 7.32, w: 9.5, h: 0.25,
    fontSize: 8, color: MUTED, italic: true, fontFace: "Calibri",
  });
}

function addCoverSlide(
  pres: PptxGenJS,
  project: Project,
  student: PptxStudentInfo,
  total: number,
) {
  const s = pres.addSlide();
  (s as unknown as { transition: { type: string } }).transition = { type: "fade" };
  s.background = { color: PRIMARY };

  // Decorative elements
  s.addShape(pres.ShapeType.ellipse, {
    x: -2, y: -2, w: 6, h: 6,
    fill: { color: PRIMARY_DARK, transparency: 50 },
    line: { color: PRIMARY_DARK, width: 0 },
  });
  s.addShape(pres.ShapeType.ellipse, {
    x: 9.5, y: 4.5, w: 5, h: 5,
    fill: { color: ACCENT, transparency: 75 },
    line: { color: ACCENT, width: 0 },
  });
  s.addShape(pres.ShapeType.rect, {
    x: 0, y: 6.8, w: "100%", h: 0.7,
    fill: { color: PRIMARY_DARK },
    line: { color: PRIMARY_DARK, width: 0 },
  });

  // Brand badge
  s.addShape(pres.ShapeType.roundRect, {
    x: 0.7, y: 0.6, w: 2.2, h: 0.55,
    fill: { color: WHITE },
    line: { color: WHITE, width: 0 },
    rectRadius: 0.27,
  });
  s.addText("Mon PFE", {
    x: 0.7, y: 0.6, w: 2.2, h: 0.55,
    fontSize: 16, bold: true, color: PRIMARY,
    align: "center", valign: "middle", fontFace: "Calibri",
  });

  // Specialty pill
  s.addShape(pres.ShapeType.roundRect, {
    x: 0.7, y: 1.4, w: 4.5, h: 0.45,
    fill: { color: PRIMARY_DARK },
    line: { color: PRIMARY_DARK, width: 0 },
    rectRadius: 0.22,
  });
  s.addText(`Spécialité : ${student.specialtyLabel}`, {
    x: 0.85, y: 1.4, w: 4.3, h: 0.45,
    fontSize: 12, bold: true, color: WHITE,
    align: "left", valign: "middle", fontFace: "Calibri",
  });

  // Title
  s.addText(project.title, {
    x: 0.7, y: 2.2, w: 12, h: 2.6,
    fontSize: 40, bold: true, color: WHITE,
    fontFace: "Calibri", valign: "top",
  });

  // Divider
  s.addShape(pres.ShapeType.rect, {
    x: 0.7, y: 5, w: 1.2, h: 0.08,
    fill: { color: ACCENT },
    line: { color: ACCENT, width: 0 },
  });

  // Student info
  const lines: { text: string; bold?: boolean }[] = [
    { text: "Présenté par ", bold: false },
    { text: student.fullName, bold: true },
  ];
  if (student.supervisorName) {
    lines.push({ text: "  ·  Encadrant : ", bold: false });
    lines.push({ text: student.supervisorName, bold: true });
  }
  s.addText(
    lines.map((l) => ({
      text: l.text,
      options: { bold: l.bold, color: WHITE, fontSize: 14, fontFace: "Calibri" },
    })),
    {
      x: 0.7, y: 5.2, w: 12, h: 0.4,
      valign: "middle",
    },
  );

  if (student.institutionName || student.academicYear) {
    const parts = [student.institutionName, student.academicYear].filter(Boolean).join("  ·  ");
    s.addText(parts, {
      x: 0.7, y: 5.65, w: 12, h: 0.35,
      fontSize: 12, color: WHITE, italic: true, fontFace: "Calibri",
    });
  }

  // Footer brand
  s.addText(`Mon PFE  ·  PFE généré par IA  ·  ${total} diapositives`, {
    x: 0.6, y: 6.85, w: 12.8, h: 0.6,
    fontSize: 10, color: WHITE, fontFace: "Calibri",
    align: "center", valign: "middle",
  });
}

function addContentSlide(
  pres: PptxGenJS,
  slide: { title: string; bullets: string[] },
  pageNum: number,
  total: number,
  student: PptxStudentInfo,
  projectTitle: string,
) {
  const s = pres.addSlide();
  (s as unknown as { transition: { type: string } }).transition = { type: "push" };
  decorateBackground(s, pres);

  // Title bar
  s.addShape(pres.ShapeType.rect, {
    x: 0.6, y: 0.45, w: 0.12, h: 0.65,
    fill: { color: ACCENT },
    line: { color: ACCENT, width: 0 },
  });
  s.addText(slide.title, {
    x: 0.9, y: 0.4, w: 11.5, h: 0.75,
    fontSize: 28, bold: true, color: PRIMARY,
    fontFace: "Calibri", valign: "middle",
  });
  s.addShape(pres.ShapeType.line, {
    x: 0.6, y: 1.2, w: 12.7, h: 0,
    line: { color: PRIMARY, width: 1.25, dashType: "solid" },
  });

  // Bullets with custom marker
  const bullets = slide.bullets || [];
  const startY = 1.6;
  const rowHeight = Math.min(0.85, (5.2) / Math.max(bullets.length, 1));

  bullets.forEach((b, i) => {
    const y = startY + i * rowHeight;
    // Number circle
    s.addShape(pres.ShapeType.ellipse, {
      x: 0.85, y: y + 0.1, w: 0.45, h: 0.45,
      fill: { color: PRIMARY },
      line: { color: PRIMARY, width: 0 },
    });
    s.addText(String(i + 1), {
      x: 0.85, y: y + 0.1, w: 0.45, h: 0.45,
      fontSize: 13, bold: true, color: WHITE,
      align: "center", valign: "middle", fontFace: "Calibri",
    });
    // Bullet text
    s.addText(b, {
      x: 1.45, y: y, w: 11.0, h: rowHeight,
      fontSize: 16, color: DARK,
      fontFace: "Calibri", valign: "middle",
    });
  });

  addFooter(s, pres, pageNum, total, student, projectTitle);
}

function addSectionDivider(
  pres: PptxGenJS,
  title: string,
  pageNum: number,
  total: number,
  student: PptxStudentInfo,
  projectTitle: string,
) {
  const s = pres.addSlide();
  (s as unknown as { transition: { type: string } }).transition = { type: "fade" };
  s.background = { color: LIGHT };
  s.addShape(pres.ShapeType.rect, {
    x: 0, y: 0, w: "100%", h: "100%",
    fill: { type: "solid", color: PRIMARY, transparency: 0 },
    line: { color: PRIMARY, width: 0 },
  });
  // Gradient simulate via two shapes
  s.addShape(pres.ShapeType.rect, {
    x: 0, y: 0, w: "100%", h: 7.5,
    fill: { color: PRIMARY },
    line: { color: PRIMARY, width: 0 },
  });
  s.addShape(pres.ShapeType.rect, {
    x: 0, y: 3, w: "100%", h: 4.5,
    fill: { color: PRIMARY_DARK, transparency: 50 },
    line: { color: PRIMARY_DARK, width: 0 },
  });

  s.addShape(pres.ShapeType.ellipse, {
    x: -2, y: 2, w: 6, h: 6,
    fill: { color: ACCENT, transparency: 80 },
    line: { color: ACCENT, width: 0 },
  });

  s.addText("CHAPITRE", {
    x: 1, y: 2.6, w: 11.4, h: 0.5,
    fontSize: 18, bold: true, color: ACCENT,
    fontFace: "Calibri", charSpacing: 8,
  });
  s.addShape(pres.ShapeType.rect, {
    x: 1, y: 3.15, w: 1.2, h: 0.08,
    fill: { color: ACCENT }, line: { color: ACCENT, width: 0 },
  });
  s.addText(title, {
    x: 1, y: 3.4, w: 11.4, h: 1.5,
    fontSize: 36, bold: true, color: WHITE,
    fontFace: "Calibri", valign: "top",
  });

  addFooter(s, pres, pageNum, total, student, projectTitle);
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
  pres.company = "Mon PFE";

  const slides = project.slides || [];
  // Total = cover + section divider + N content slides + thanks divider
  const totalContent = slides.length;
  const total = 1 + totalContent;

  addCoverSlide(pres, project, student, total);

  let pageNum = 2;
  slides.forEach((slide, idx) => {
    const titleLower = (slide.title || "").toLowerCase();
    const isDivider =
      idx === 0 ||
      titleLower.includes("plan de la présentation") ||
      titleLower.includes("merci");
    if (isDivider && idx !== 0) {
      addSectionDivider(pres, slide.title, pageNum, total, student, project.title);
    } else {
      addContentSlide(pres, slide, pageNum, total, student, project.title);
    }
    pageNum++;
  });

  const data = (await pres.write({ outputType: "nodebuffer" })) as Buffer;
  return data;
}
