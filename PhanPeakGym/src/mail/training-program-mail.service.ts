import { Injectable, NotFoundException } from '@nestjs/common';
import { MailService } from './mail.service';
import { MailTemplateService, TrainingProgramEmailData } from './mail-template.service';
import { PdfService } from './pdf.service';
import { TrainingProgramsService } from '../training-programs/training-programs.service';
import { ClientsService } from '../clients/clients.service';
import { TrainingProgram } from '../entities/training-program.entity';
import { getTextByLanguage } from '../common/utils/language.util';

@Injectable()
export class TrainingProgramMailService {
  constructor(
    private readonly mailService: MailService,
    private readonly templateService: MailTemplateService,
    private readonly pdfService: PdfService,
    private readonly trainingProgramsService: TrainingProgramsService,
    private readonly clientsService: ClientsService,
  ) {}

  /**
   * Send training program email to client
   * @param programId Training program ID
   * @param clientEmail Optional: override client email (for testing)
   * @returns Promise with email info
   */
  async sendTrainingProgramToClient(
    programId: number,
    clientEmail?: string,
  ): Promise<{ success: boolean; messageId?: string; error?: string }> {
    try {
      // Get training program with all relations
      const program = await this.trainingProgramsService.findOne(programId);
      
      if (!program) {
        throw new NotFoundException('Training program not found');
      }

      // Get client information
      const client = await this.clientsService.findOne(program.client_id);

      if (!client) {
        throw new NotFoundException('Client not found');
      }

      // Use provided email or client email
      const email = clientEmail || client.email;

      if (!email) {
        throw new Error('Client email is not available');
      }

      // Prepare email data
      const emailData = this.prepareEmailData(program, client);

      // Generate email content
      const html = this.templateService.generateTrainingProgramEmail(emailData);
      const text = this.templateService.generateTrainingProgramEmailText(emailData);

      // Generate PDF attachment
      const pdfBuffer = await this.pdfService.generateTrainingProgramPdf(program);
      const pdfFileName = `Lich-tap-tuan-${program.week}-${client.full_name.replace(/\s+/g, '-')}.pdf`;

      // Send email with PDF attachment
      const info = await this.mailService.sendMail({
        to: email,
        subject: `Lịch tập tuần ${program.week} - ${client.full_name}`,
        html,
        text,
        attachments: [
          {
            filename: pdfFileName,
            content: pdfBuffer,
            contentType: 'application/pdf',
          },
        ],
      });

      return {
        success: true,
        messageId: info.messageId,
      };
    } catch (error) {
      return {
        success: false,
        error: error.message || 'Failed to send email',
      };
    }
  }

  /**
   * Send training program to multiple clients
   * @param programIds Array of training program IDs
   * @returns Array of results
   */
  async sendTrainingProgramsToClients(
    programIds: number[],
  ): Promise<Array<{ programId: number; success: boolean; messageId?: string; error?: string }>> {
    const results = await Promise.allSettled(
      programIds.map(async (programId) => {
        const result = await this.sendTrainingProgramToClient(programId);
        return { programId, ...result };
      }),
    );

    return results.map((result, index) => {
      if (result.status === 'fulfilled') {
        return result.value;
      } else {
        return {
          programId: programIds[index],
          success: false,
          error: result.reason?.message || 'Unknown error',
        };
      }
    });
  }

  /**
   * Prepare email data from training program entity
   */
  private prepareEmailData(
    program: TrainingProgram,
    client: { full_name: string; email?: string },
  ): TrainingProgramEmailData {
    const ptName = program.created_by_user?.full_name || 'PT';

    const sections = (program.sections || []).map((section) => ({
      sectionName: section.section_name,
      dayOfWeek: section.day_of_week,
      items: (section.items || []).map((item) => {
        // Handle multi-language exercise name
        let exerciseName = 'Unknown Exercise';
        if (item.exercise?.name) {
          if (typeof item.exercise.name === 'string') {
            exerciseName = item.exercise.name;
          } else if (typeof item.exercise.name === 'object') {
            // MultiLanguageText object
            exerciseName = getTextByLanguage(item.exercise.name, 'vi') || 
                          getTextByLanguage(item.exercise.name, 'en') || 
                          'Unknown Exercise';
          }
        }

        return {
          exerciseName,
          sets: item.sets,
          reps: item.reps,
          rpe: item.rpe,
          rir: item.rir,
          tempo: item.tempo,
          restSeconds: item.rest_seconds,
          note: item.note,
        };
      }),
    }));

    return {
      clientName: client.full_name,
      clientEmail: client.email || '',
      ptName,
      week: program.week,
      description: program.description,
      sections,
    };
  }
}

