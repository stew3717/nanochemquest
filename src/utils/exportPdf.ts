import { jsPDF } from 'jspdf';
import type { GameMode } from './storage';

export interface PdfModeStat {
  mode: GameMode;
  label: string;
  correct: number;
  total: number;
  pct: number | null;
}

export interface ReflectionPdfData {
  studentName: string;
  overallCorrect: number;
  overallTotal: number;
  overallPct: number | null;
  byMode: PdfModeStat[];
  missedTitles: string[];
  q1Nano: string;
  q2Symbolic: string;
  q3Tricky: string;
}

function sanitizeForPdf(text: string): string {
  return text
    .replace(/→/g, '->')
    .replace(/−/g, '-')
    .replace(/–|—/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/₀/g, '0')
    .replace(/₁/g, '1')
    .replace(/₂/g, '2')
    .replace(/₃/g, '3')
    .replace(/₄/g, '4')
    .replace(/₅/g, '5')
    .replace(/₆/g, '6')
    .replace(/₇/g, '7')
    .replace(/₈/g, '8')
    .replace(/₉/g, '9')
    .replace(/⁺/g, '+')
    .replace(/⁻/g, '-')
    .replace(/[^\x09\x0A\x0D\x20-\x7E]/g, '');
}

export function downloadReflectionPdf(data: ReflectionPdfData): void {
  const doc = new jsPDF({ unit: 'pt', format: 'letter' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 48;
  const contentWidth = pageWidth - margin * 2;
  let y = 0;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 54) {
      doc.addPage();
      y = margin;
    }
  };

  // Header accent strip
  doc.setFillColor(15, 82, 186); // #0F52BA
  doc.rect(0, 0, pageWidth, 82, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('MatterShift Reflection Sheet', margin, 38);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(224, 236, 255);
  doc.text('Physical vs. Chemical Changes  |  Macro, Nano & Symbolic Representations', margin, 58);

  y = 112;

  // Student info row
  const dateStr = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  doc.setTextColor(17, 24, 39);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('Student:', margin, y);
  doc.setFont('helvetica', 'normal');
  const cleanName = sanitizeForPdf(data.studentName.trim());
  doc.text(cleanName || '____________________________', margin + 48, y);

  doc.setFont('helvetica', 'bold');
  doc.text('Date:', pageWidth - margin - 145, y);
  doc.setFont('helvetica', 'normal');
  doc.text(dateStr, pageWidth - margin - 112, y);

  y += 16;
  doc.setDrawColor(221, 227, 234);
  doc.setLineWidth(1);
  doc.line(margin, y, pageWidth - margin, y);
  y += 26;

  // Practice Results section
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(17, 24, 39);
  doc.text('Practice Results', margin, y);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 82, 186);
  const overallLabel =
    data.overallPct !== null
      ? `Overall: ${data.overallCorrect} / ${data.overallTotal} (${data.overallPct}%)`
      : 'Overall: No questions answered yet';
  doc.text(overallLabel, pageWidth - margin, y, { align: 'right' });

  y += 14;

  // 3-column mode boxes
  const boxGap = 12;
  const boxW = (contentWidth - boxGap * 2) / 3;
  const boxH = 58;
  data.byMode.forEach((m, idx) => {
    const bx = margin + idx * (boxW + boxGap);
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(221, 227, 234);
    doc.roundedRect(bx, y, boxW, boxH, 6, 6, 'FD');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text(sanitizeForPdf(m.label), bx + 12, y + 18);

    if (m.pct !== null) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(16);
      doc.setTextColor(17, 24, 39);
      doc.text(`${m.pct}%`, bx + 12, y + 38);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(75, 85, 99);
      doc.text(`${m.correct} of ${m.total} right`, bx + 12, y + 50);
    } else {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(100, 116, 139);
      doc.text('Not attempted', bx + 12, y + 39);
    }
  });

  y += boxH + 18;

  // Missed scenarios note (if any)
  if (data.missedTitles.length > 0) {
    const missedText = sanitizeForPdf(data.missedTitles.join(', '));
    const lines = doc.splitTextToSize(missedText, contentWidth - 20);
    const noteH = 26 + lines.length * 13;
    ensureSpace(noteH);
    doc.setFillColor(255, 247, 237);
    doc.setDrawColor(254, 215, 170);
    doc.roundedRect(margin, y, contentWidth, noteH, 6, 6, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(154, 52, 18);
    doc.text('Examples missed at least once (worth reviewing):', margin + 10, y + 16);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.text(lines, margin + 10, y + 30);
    y += noteH + 22;
  } else {
    y += 8;
  }

  // Reflection Responses
  ensureSpace(40);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(17, 24, 39);
  doc.text('Reflection Responses', margin, y);
  y += 18;

  const prompts = [
    {
      q: '1. In your own words, how can you tell a physical change from a chemical change by looking at a particle (nano) diagram?',
      a: data.q1Nano,
    },
    {
      q: '2. How can you tell a physical change from a chemical change by looking at a symbolic equation? Give one example from the activities.',
      a: data.q2Symbolic,
    },
    {
      q: '3. Which scenario surprised you the most or felt trickiest, and what helped you figure it out?',
      a: data.q3Tricky,
    },
  ];

  for (const item of prompts) {
    const qLines = doc.splitTextToSize(sanitizeForPdf(item.q), contentWidth);
    const cleanAnswer = sanitizeForPdf(item.a.trim() || '(No answer entered)');
    const aLines = doc.splitTextToSize(cleanAnswer, contentWidth - 24);
    const boxHeight = Math.max(54, aLines.length * 14 + 22);
    ensureSpace(qLines.length * 14 + boxHeight + 24);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(17, 24, 39);
    doc.text(qLines, margin, y);
    y += qLines.length * 14 + 6;

    doc.setFillColor(251, 252, 253);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(margin, y, contentWidth, boxHeight, 5, 5, 'FD');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(31, 41, 55);
    doc.text(aLines, margin + 12, y + 18);

    y += boxHeight + 20;
  }

  // Quiet footer on every page
  const pageCount = doc.getNumberOfPages();
  for (let p = 1; p <= pageCount; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text(
      `MatterShift Chemistry Practice  -  Page ${p} of ${pageCount}`,
      pageWidth / 2,
      pageHeight - 26,
      { align: 'center' }
    );
  }

  const slugName = cleanName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const filename = slugName
    ? `mattershift-reflection-${slugName}.pdf`
    : 'mattershift-reflection.pdf';

  doc.save(filename);
}
