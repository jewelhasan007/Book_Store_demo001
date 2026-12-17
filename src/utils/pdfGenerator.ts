import { jsPDF } from 'jspdf';
import { Book } from '../types/book';

export function downloadBookEditionPdf(book: Book, licensedTo?: string): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'letter',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 64;
  const contentWidth = pageWidth - marginX * 2;
  const primaryFormat = book.formats[0];

  // Page 1: Archival Title & Colophon Page
  doc.setFillColor(250, 249, 247);
  doc.rect(0, 0, pageWidth, pageHeight, 'F');

  doc.setDrawColor(27, 67, 50);
  doc.setLineWidth(1.5);
  doc.line(marginX, 72, pageWidth - marginX, 72);

  doc.setFont('times', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(87, 86, 82);
  doc.text(`ALDER & FOLIO DIGITAL EDITION  ·  ${book.category.toUpperCase()}`, marginX, 94);

  doc.setFont('times', 'bold');
  doc.setFontSize(30);
  doc.setTextColor(20, 20, 19);
  const titleLines = doc.splitTextToSize(book.title, contentWidth);
  doc.text(titleLines, marginX, 165);

  const afterTitleY = 165 + titleLines.length * 36;

  doc.setFont('times', 'italic');
  doc.setFontSize(16);
  doc.setTextColor(87, 86, 82);
  const subtitleLines = doc.splitTextToSize(book.subtitle, contentWidth);
  doc.text(subtitleLines, marginX, afterTitleY + 8);

  const afterSubY = afterTitleY + 8 + subtitleLines.length * 22;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(27, 67, 50);
  doc.text(`By ${book.author}`, marginX, afterSubY + 26);

  // Synopsis block
  doc.setDrawColor(229, 227, 221);
  doc.setLineWidth(0.75);
  doc.line(marginX, afterSubY + 56, pageWidth - marginX, afterSubY + 56);

  doc.setFont('times', 'normal');
  doc.setFontSize(12);
  doc.setTextColor(63, 62, 58);
  const descLines = doc.splitTextToSize(book.description, contentWidth);
  doc.text(descLines, marginX, afterSubY + 86);

  // Colophon Specs at Bottom of Page 1
  const colophonY = pageHeight - 170;
  doc.setDrawColor(229, 227, 221);
  doc.line(marginX, colophonY, pageWidth - marginX, colophonY);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(87, 86, 82);
  doc.text(`Publisher: ${book.publisher}`, marginX, colophonY + 24);
  doc.text(`Year: ${book.year}  ·  Print Extent: ${book.pages} pages  ·  Dimensions: ${book.dimensions}`, marginX, colophonY + 40);
  doc.text(`ISBN (${primaryFormat.name}): ${primaryFormat.isbn}`, marginX, colophonY + 56);

  if (licensedTo) {
    doc.setTextColor(27, 67, 50);
    doc.text(`Licensed Digital Copy for: ${licensedTo}`, marginX, colophonY + 82);
  }

  // Page 2: Table of Contents & Reading Excerpt
  doc.addPage();
  doc.setFillColor(250, 249, 247);
  doc.rect(0, 0, pageWidth, pageHeight, 'F');

  let cursorY = 76;

  doc.setFont('times', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(20, 20, 19);
  doc.text('Contents', marginX, cursorY);
  cursorY += 28;

  doc.setFont('times', 'normal');
  doc.setFontSize(11.5);
  doc.setTextColor(63, 62, 58);
  book.tableOfContents.forEach((chapter, idx) => {
    const pageNum = String((idx + 1) * 18 + 4).padStart(2, '0');
    doc.text(chapter, marginX, cursorY);
    doc.text(`p. ${pageNum}`, pageWidth - marginX, cursorY, { align: 'right' });
    cursorY += 20;
  });

  cursorY += 20;
  doc.setDrawColor(229, 227, 221);
  doc.line(marginX, cursorY, pageWidth - marginX, cursorY);
  cursorY += 36;

  doc.setFont('times', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(20, 20, 19);
  doc.text('Opening Chapter', marginX, cursorY);
  cursorY += 30;

  doc.setFont('times', 'normal');
  doc.setFontSize(12);
  doc.setTextColor(20, 20, 19);

  book.excerpt.forEach((paragraph) => {
    const lines = doc.splitTextToSize(paragraph, contentWidth);
    if (cursorY + lines.length * 18 > pageHeight - 72) {
      doc.addPage();
      doc.setFillColor(250, 249, 247);
      doc.rect(0, 0, pageWidth, pageHeight, 'F');
      cursorY = 76;
    }
    doc.text(lines, marginX, cursorY, { lineHeightFactor: 1.5 });
    cursorY += lines.length * 18 + 16;
  });

  // Footer across pages
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(115, 113, 108);
    doc.text(`${book.title} — Alder & Folio Digital Archive`, marginX, pageHeight - 36);
    doc.text(`Page ${i} of ${totalPages}`, pageWidth - marginX, pageHeight - 36, { align: 'right' });
  }

  doc.save(`${book.slug}-alder-folio-edition.pdf`);
}
