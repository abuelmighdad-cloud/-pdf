import { jsPDF } from 'jspdf';
import { PDFSettings } from '../types';

const PAGE_DIMENSIONS = {
  A4: { width: 595, height: 842 }, // in points (72 points/inch)
  Letter: { width: 612, height: 792 }
};

// Check if a string contains Arabic characters
export function hasArabic(text: string): boolean {
  const arabicPattern = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
  return arabicPattern.test(text);
}

// Generate canvases for previewing or saving
export async function generatePDFCanvases(settings: PDFSettings): Promise<HTMLCanvasElement[]> {
  // Ensure fonts are fully loaded before rendering
  if (typeof document !== 'undefined' && document.fonts) {
    await document.fonts.ready;
  }

  const {
    pageSize,
    text,
    fontFamily,
    fontSize,
    lineHeight,
    alignment,
    textColor,
    backgroundColor,
    margin,
    showHeader,
    headerText,
    showFooter,
    footerText
  } = settings;

  // Set high resolution scale (3x for crisp text rendering)
  const scale = 3;
  const dims = PAGE_DIMENSIONS[pageSize];
  const widthPx = dims.width * scale;
  const heightPx = dims.height * scale;
  const marginPx = margin * scale;

  const printableWidthPx = widthPx - 2 * marginPx;

  // Create an off-screen canvas to measure text
  const measureCanvas = document.createElement('canvas');
  const measureCtx = measureCanvas.getContext('2d')!;
  const fontSizePx = fontSize * scale;
  measureCtx.font = `${fontSizePx}px "${fontFamily}", sans-serif`;

  // Paragraph processing & word wrapping
  const paragraphs = text.split('\n');
  const allLines: string[] = [];

  for (const paragraph of paragraphs) {
    if (paragraph.trim() === '') {
      allLines.push('');
      continue;
    }

    const words = paragraph.split(' ');
    let currentLine = '';

    for (const word of words) {
      const testLine = currentLine ? currentLine + ' ' + word : word;
      const metrics = measureCtx.measureText(testLine);
      
      if (metrics.width > printableWidthPx && currentLine !== '') {
        allLines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }
    if (currentLine !== '') {
      allLines.push(currentLine);
    }
  }

  // Calculate layout bounds - set to 0 as we only export the user's typed text
  const headerSpacePx = 0;
  const footerSpacePx = 0;

  const yStart = marginPx;
  const yEnd = heightPx - marginPx;
  const lineHeightPx = fontSizePx * lineHeight;

  const pagesData: string[][] = [[]];
  let currentPageLines = pagesData[0];
  let currentY = yStart;

  // Split lines across pages
  for (const line of allLines) {
    // If it's a blank line, it still occupies line height
    const lineCost = line === '' ? lineHeightPx * 0.8 : lineHeightPx;
    
    if (currentY + lineCost > yEnd) {
      const newPage: string[] = [];
      pagesData.push(newPage);
      currentPageLines = newPage;
      currentY = yStart;
    }
    
    currentPageLines.push(line);
    currentY += lineCost;
  }

  // Render pages to canvases
  const canvases: HTMLCanvasElement[] = [];

  pagesData.forEach((pageLines) => {
    const canvas = document.createElement('canvas');
    canvas.width = widthPx;
    canvas.height = heightPx;
    const ctx = canvas.getContext('2d')!;

    // Enable high-quality drawing
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    // 1. Draw Page Background (pure white for pristine document printing)
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, widthPx, heightPx);

    // 2. Draw Page Body Text (only what the user typed)
    ctx.font = `${fontSizePx}px "${fontFamily}", sans-serif`;
    ctx.fillStyle = textColor === '#ffffff' ? '#1e293b' : textColor; // Ensure visible black/charcoal text if background was white

    let textY = yStart + fontSizePx; // Start slightly below top margin boundary

    pageLines.forEach((line) => {
      if (line === '') {
        textY += lineHeightPx * 0.8;
        return;
      }

      const isLineArabic = hasArabic(line);
      ctx.direction = isLineArabic ? 'rtl' : 'ltr';

      // Alignment Logic
      const drawAlign: CanvasTextAlign = alignment === 'justify'
        ? (isLineArabic ? 'right' : 'left')
        : alignment;

      ctx.textAlign = drawAlign;

      let drawX = marginPx;
      if (drawAlign === 'right') {
        drawX = widthPx - marginPx;
      } else if (drawAlign === 'center') {
        drawX = widthPx / 2;
      }

      ctx.fillText(line, drawX, textY);
      textY += lineHeightPx;
    });

    canvases.push(canvas);
  });

  return canvases;
}

// Convert canvases to PDF and initiate download
export function downloadPDFFromCanvases(canvases: HTMLCanvasElement[], title: string, pageSize: string) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: pageSize.toLowerCase()
  });

  canvases.forEach((canvas, index) => {
    if (index > 0) {
      doc.addPage();
    }

    const pdfWidth = doc.internal.pageSize.getWidth();
    const pdfHeight = doc.internal.pageSize.getHeight();

    // 0.95 quality JPEGs keep files compact while looking gorgeous
    const imgData = canvas.toDataURL('image/jpeg', 0.95);
    doc.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');
  });

  const sanitizedTitle = title.trim().replace(/[^a-zA-Z0-9_\u0600-\u06FF]/g, '_') || 'document';
  doc.save(`${sanitizedTitle}.pdf`);
}
