import { Injectable, Logger } from '@nestjs/common';
import { TrainingProgram } from '../entities/training-program.entity';
import { getTextByLanguage } from '../common/utils/language.util';
import * as path from 'path';
import * as fs from 'fs';

// Import pdfkit using require for CommonJS compatibility
const PDFDocument = require('pdfkit');

// Type for PDFDocument instance
type PDFDocumentType = InstanceType<typeof PDFDocument>;

@Injectable()
export class PdfService {
  private readonly logger = new Logger(PdfService.name);
  private vietnameseFont: Buffer | null = null;
  private vietnameseFontBold: Buffer | null = null;

  constructor() {
    this.loadVietnameseFonts();
  }

  /**
   * Load Vietnamese fonts (supports diacritics)
   * Falls back to system fonts if custom fonts not found
   */
  private loadVietnameseFonts(): void {
    try {
      // Try multiple paths (for both dev and production)
      const possiblePaths = [
        path.join(__dirname, 'fonts'), // dist/mail/fonts (production)
        path.join(__dirname, '..', 'mail', 'fonts'), // dist/mail/fonts (alternative)
        path.join(process.cwd(), 'src', 'mail', 'fonts'), // src/mail/fonts (dev)
        path.join(process.cwd(), 'dist', 'mail', 'fonts'), // dist/mail/fonts (production)
      ];

      let fontsDir: string | null = null;
      for (const fontPath of possiblePaths) {
        if (fs.existsSync(fontPath)) {
          fontsDir = fontPath;
          this.logger.log(`Found fonts directory: ${fontPath}`);
          break;
        }
      }

      if (!fontsDir) {
        this.logger.warn('Fonts directory not found. Using system fonts.');
        this.logger.warn('Searched paths:', possiblePaths);
        return;
      }

      // Try to find font files (case-insensitive, various names)
      const fontFiles = fs.readdirSync(fontsDir);
      this.logger.log(`Found font files: ${fontFiles.join(', ')}`);

      // Look for regular font (case-insensitive)
      const regularFont = fontFiles.find(
        (file) =>
          file.toLowerCase().includes('notosans') &&
          (file.toLowerCase().includes('regular') || !file.toLowerCase().includes('bold')) &&
          (file.endsWith('.ttf') || file.endsWith('.otf')),
      );

      // Look for bold font (case-insensitive)
      const boldFont = fontFiles.find(
        (file) =>
          file.toLowerCase().includes('notosans') &&
          file.toLowerCase().includes('bold') &&
          (file.endsWith('.ttf') || file.endsWith('.otf')),
      );

      if (regularFont) {
        const fontPath = path.join(fontsDir, regularFont);
        this.vietnameseFont = fs.readFileSync(fontPath);
        this.logger.log(`Loaded Vietnamese font: ${regularFont}`);
      }

      if (boldFont) {
        const fontPath = path.join(fontsDir, boldFont);
        this.vietnameseFontBold = fs.readFileSync(fontPath);
        this.logger.log(`Loaded Vietnamese font: ${boldFont}`);
      }

      // If custom fonts not found, will use system fonts
      if (!this.vietnameseFont) {
        this.logger.warn('Vietnamese fonts not found. Using system fonts. Some Vietnamese characters may not display correctly.');
        this.logger.warn(`Fonts directory: ${fontsDir}`);
        this.logger.warn(`Available files: ${fontFiles.join(', ')}`);
      }
    } catch (error) {
      this.logger.warn('Failed to load Vietnamese fonts', error);
    }
  }

  /**
   * Generate PDF from training program
   * @param program Training program with all relations
   * @returns Buffer containing PDF data
   */
  async generateTrainingProgramPdf(program: TrainingProgram): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({
          size: 'A4',
          margins: { top: 50, bottom: 50, left: 50, right: 50 },
        });

        // Register Vietnamese fonts if available
        if (this.vietnameseFont) {
          doc.registerFont('Vietnamese', this.vietnameseFont);
        }
        if (this.vietnameseFontBold) {
          doc.registerFont('VietnameseBold', this.vietnameseFontBold);
        }

        const buffers: Buffer[] = [];

        doc.on('data', (buffer) => buffers.push(buffer));
        doc.on('end', () => {
          const pdfBuffer = Buffer.concat(buffers);
          resolve(pdfBuffer);
        });
        doc.on('error', (error) => {
          this.logger.error('Error generating PDF', error);
          reject(error);
        });

        // Generate PDF content
        this.addHeader(doc, program);
        this.addProgramInfo(doc, program);
        this.addSections(doc, program);
        this.addFooter(doc);

        // Finalize PDF
        doc.end();
      } catch (error) {
        this.logger.error('Failed to generate PDF', error);
        reject(error);
      }
    });
  }

  /**
   * Add header to PDF
   */
  private addHeader(doc: PDFDocumentType, program: TrainingProgram): void {
    // Title
    const titleFont = this.vietnameseFontBold ? 'VietnameseBold' : 'Helvetica-Bold';
    doc
      .fontSize(24)
      .font(titleFont)
      .fillColor('#1976d2')
      .text('🏋️ LỊCH TẬP TUẦN', 50, 50, { align: 'center' });

    doc
      .fontSize(32)
      .font(titleFont)
      .fillColor('#1976d2')
      .text(`${program.week}`, 50, 80, { align: 'center' });

    // Line separator
    doc
      .moveTo(50, 120)
      .lineTo(545, 120)
      .strokeColor('#1976d2')
      .lineWidth(2)
      .stroke();

    doc.moveDown(2);
  }

  /**
   * Add program information
   */
  private addProgramInfo(doc: PDFDocumentType, program: TrainingProgram): void {
    const y = doc.y;
    let currentY = y;
    const normalFont = this.vietnameseFont ? 'Vietnamese' : 'Helvetica';
    const boldFont = this.vietnameseFontBold ? 'VietnameseBold' : 'Helvetica-Bold';

    // Client info
    doc
      .fontSize(12)
      .font(normalFont)
      .fillColor('#333333')
      .text('Khách hàng:', 50, currentY)
      .font(boldFont)
      .text(program.client?.full_name || 'N/A', 150, currentY);

    currentY += 20;

    // PT info
    doc
      .font(normalFont)
      .text('Huấn luyện viên:', 50, currentY)
      .font(boldFont)
      .text(program.created_by_user?.full_name || 'N/A', 150, currentY);

    currentY += 20;

    // Week info
    doc
      .font(normalFont)
      .text('Tuần:', 50, currentY)
      .font(boldFont)
      .text(`Tuần ${program.week}`, 150, currentY);

    // Description if exists
    if (program.description) {
      currentY += 30;
      doc
        .font(normalFont)
        .fontSize(11)
        .fillColor('#666666')
        .text(program.description, 50, currentY, {
          width: 495,
          align: 'justify',
        });
    }

    doc.moveDown(2);
  }

  /**
   * Add training sections
   */
  private addSections(doc: PDFDocumentType, program: TrainingProgram): void {
    const dayOfWeekMap: Record<string, string> = {
      monday: 'Thứ 2',
      tuesday: 'Thứ 3',
      wednesday: 'Thứ 4',
      thursday: 'Thứ 5',
      friday: 'Thứ 6',
      saturday: 'Thứ 7',
      sunday: 'Chủ nhật',
    };

    const sections = program.sections || [];
    const sortedSections = [...sections].sort((a, b) => {
      const dayOrder = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
      const aIndex = dayOrder.indexOf(a.day_of_week);
      const bIndex = dayOrder.indexOf(b.day_of_week);
      if (aIndex !== bIndex) return aIndex - bIndex;
      return a.section_order - b.section_order;
    });

    sortedSections.forEach((section, sectionIndex) => {
      // Check if we need a new page
      if (doc.y > 700) {
        doc.addPage();
      }

      const dayName = dayOfWeekMap[section.day_of_week] || section.day_of_week;
      const sectionTitle = `${dayName} - ${section.section_name}`;

      // Section header
      const sectionHeaderFont = this.vietnameseFontBold ? 'VietnameseBold' : 'Helvetica-Bold';
      doc
        .fontSize(16)
        .font(sectionHeaderFont)
        .fillColor('#1976d2')
        .text(sectionTitle, 50, doc.y, {
          width: 495,
        });

      doc.moveDown(0.5);

      // Table header
      const tableTop = doc.y;
      const tableLeft = 50;
      const colWidths = [30, 200, 150, 115]; // #, Exercise, Sets x Reps, Notes
      const rowHeight = 25;
      const headerHeight = 30;

      // Header background
      doc
        .rect(tableLeft, tableTop, 495, headerHeight)
        .fillColor('#f5f5f5')
        .fill()
        .strokeColor('#e0e0e0')
        .stroke();

      // Header text
      const headerFont = this.vietnameseFontBold ? 'VietnameseBold' : 'Helvetica-Bold';
      doc
        .fontSize(10)
        .font(headerFont)
        .fillColor('#333333')
        .text('#', tableLeft + 5, tableTop + 10)
        .text('Bài tập', tableLeft + colWidths[0] + 5, tableTop + 10)
        .text('Sets x Reps', tableLeft + colWidths[0] + colWidths[1] + 5, tableTop + 10)
        .text('Ghi chú', tableLeft + colWidths[0] + colWidths[1] + colWidths[2] + 5, tableTop + 10);

      // Table rows
      const items = (section.items || []).sort((a, b) => a.order - b.order);
      for (let itemIndex = 0; itemIndex < items.length; itemIndex++) {
        const item = items[itemIndex];
        const rowY = tableTop + headerHeight + itemIndex * rowHeight;

        // Check if we need a new page
        if (rowY + rowHeight > 750) {
          doc.addPage();
          // Redraw header on new page
          const newTableTop = doc.y;
          doc
            .rect(tableLeft, newTableTop, 495, headerHeight)
            .fillColor('#f5f5f5')
            .fill()
            .strokeColor('#e0e0e0')
            .stroke();
          doc
            .fontSize(10)
            .font('Helvetica-Bold')
            .fillColor('#333333')
            .text('#', tableLeft + 5, newTableTop + 10)
            .text('Bài tập', tableLeft + colWidths[0] + 5, newTableTop + 10)
            .text('Sets x Reps', tableLeft + colWidths[0] + colWidths[1] + 5, newTableTop + 10)
            .text('Ghi chú', tableLeft + colWidths[0] + colWidths[1] + colWidths[2] + 5, newTableTop + 10);
          // Skip this item and recalculate rowY for new page
          continue;
        }

        // Row background (alternating)
        if (itemIndex % 2 === 0) {
          doc
            .rect(tableLeft, rowY, 495, rowHeight)
            .fillColor('#fafafa')
            .fill();
        }

        // Row border
        doc
          .rect(tableLeft, rowY, 495, rowHeight)
          .strokeColor('#e0e0e0')
          .stroke();

        // Exercise name (handle multi-language)
        let exerciseName = 'Unknown Exercise';
        if (item.exercise?.name) {
          if (typeof item.exercise.name === 'string') {
            exerciseName = item.exercise.name;
          } else if (typeof item.exercise.name === 'object') {
            exerciseName =
              getTextByLanguage(item.exercise.name, 'vi') ||
              getTextByLanguage(item.exercise.name, 'en') ||
              'Unknown Exercise';
          }
        }

        // Sets x Reps with details
        const details = [];
        if (item.rpe) details.push(`RPE: ${item.rpe}`);
        if (item.rir) details.push(`RIR: ${item.rir}`);
        if (item.tempo) details.push(`Tempo: ${item.tempo}`);
        if (item.rest_seconds) details.push(`Nghỉ: ${item.rest_seconds}s`);
        const detailsText = details.length > 0 ? ` (${details.join(', ')})` : '';
        const setsReps = `${item.sets} x ${item.reps}${detailsText}`;

        // Cell content
        doc
          .fontSize(9)
          .font('Helvetica')
          .fillColor('#333333')
          .text(`${itemIndex + 1}`, tableLeft + 5, rowY + 8, {
            width: colWidths[0] - 10,
            align: 'center',
          })
          .font('Helvetica-Bold')
          .text(exerciseName, tableLeft + colWidths[0] + 5, rowY + 8, {
            width: colWidths[1] - 10,
            ellipsis: true,
          })
          .font('Helvetica')
          .fontSize(8)
          .fillColor('#666666')
          .text(setsReps, tableLeft + colWidths[0] + colWidths[1] + 5, rowY + 8, {
            width: colWidths[2] - 10,
            ellipsis: true,
          })
          .text(item.note || '-', tableLeft + colWidths[0] + colWidths[1] + colWidths[2] + 5, rowY + 8, {
            width: colWidths[3] - 10,
            ellipsis: true,
          });
      }

      // Update Y position after table
      doc.y = tableTop + headerHeight + items.length * rowHeight + 20;
      doc.moveDown(1);
    });
  }

  /**
   * Add footer to PDF
   */
  private addFooter(doc: PDFDocumentType): void {
    const pageRange = doc.bufferedPageRange();
    const pageCount = pageRange.count;
    const startPage = pageRange.start || 0;

    // Pages in pdfkit are 1-indexed
    for (let i = startPage; i < startPage + pageCount; i++) {
      doc.switchToPage(i);
      const pageNumber = i - startPage + 1;
      doc
        .fontSize(8)
        .font('Helvetica')
        .fillColor('#999999')
        .text(
          `Trang ${pageNumber} / ${pageCount}`,
          50,
          doc.page.height - 30,
          {
            width: 495,
            align: 'center',
          },
        );

      // Footer note
      doc
        .fontSize(8)
        .fillColor('#999999')
        .text(
          'Lưu ý: Hãy tuân thủ đúng lịch tập để đạt kết quả tốt nhất. Nếu có thắc mắc, vui lòng liên hệ với PT của bạn.',
          50,
          doc.page.height - 20,
          {
            width: 495,
            align: 'center',
          },
        );
    }
  }
}

