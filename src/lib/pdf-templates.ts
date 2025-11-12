import jsPDF from 'jspdf';

export interface ResumeItem {
  course: string;
  original: string;
  optimized: string;
}

export const generateModernPDF = (items: ResumeItem[], userName: string = "Student Name") => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  let y = margin;

  // Header
  doc.setFontSize(24);
  doc.setTextColor(16, 185, 129); // Primary color
  doc.text(userName, margin, y);
  y += 10;

  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text("Professional Resume", margin, y);
  y += 15;

  // Experience Section
  doc.setFontSize(16);
  doc.setTextColor(0, 0, 0);
  doc.text("EXPERIENCE", margin, y);
  y += 8;

  items.forEach((item) => {
    if (y > 270) {
      doc.addPage();
      y = margin;
    }

    doc.setFontSize(12);
    doc.setTextColor(16, 185, 129);
    doc.text(item.course, margin, y);
    y += 6;

    doc.setFontSize(10);
    doc.setTextColor(60, 60, 60);
    const lines = doc.splitTextToSize(`• ${item.optimized}`, pageWidth - 2 * margin);
    doc.text(lines, margin + 5, y);
    y += lines.length * 5 + 8;
  });

  return doc;
};

export const generateClassicPDF = (items: ResumeItem[], userName: string = "Student Name") => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 25;
  let y = margin;

  // Header with line
  doc.setFontSize(20);
  doc.setTextColor(0, 0, 0);
  doc.text(userName, pageWidth / 2, y, { align: 'center' });
  y += 8;

  doc.setLineWidth(0.5);
  doc.line(margin, y, pageWidth - margin, y);
  y += 10;

  // Experience Section
  doc.setFontSize(14);
  doc.text("Professional Experience", margin, y);
  y += 10;

  items.forEach((item) => {
    if (y > 270) {
      doc.addPage();
      y = margin;
    }

    doc.setFontSize(11);
    doc.setFont(undefined, 'bold');
    doc.text(item.course, margin, y);
    y += 6;

    doc.setFont(undefined, 'normal');
    doc.setFontSize(10);
    const lines = doc.splitTextToSize(`• ${item.optimized}`, pageWidth - 2 * margin);
    doc.text(lines, margin + 5, y);
    y += lines.length * 5 + 10;
  });

  return doc;
};

export const generateMinimalistPDF = (items: ResumeItem[], userName: string = "Student Name") => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 30;
  let y = margin;

  // Simple header
  doc.setFontSize(22);
  doc.setTextColor(40, 40, 40);
  doc.text(userName, margin, y);
  y += 15;

  doc.setFontSize(11);
  doc.setTextColor(100, 100, 100);
  doc.text("EXPERIENCE", margin, y);
  y += 12;

  items.forEach((item) => {
    if (y > 270) {
      doc.addPage();
      y = margin;
    }

    doc.setFontSize(10);
    doc.setTextColor(16, 185, 129);
    doc.text(item.course.toUpperCase(), margin, y);
    y += 6;

    doc.setTextColor(60, 60, 60);
    const lines = doc.splitTextToSize(item.optimized, pageWidth - 2 * margin);
    doc.text(lines, margin, y);
    y += lines.length * 5 + 10;
  });

  return doc;
};