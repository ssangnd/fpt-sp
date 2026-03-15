import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MailService } from './mail.service';
import { MailTemplateService } from './mail-template.service';
import { TrainingProgramMailService } from './training-program-mail.service';
import { MealPlanMailService } from './meal-plan-mail.service';
import { PdfService } from './pdf.service';
import { MailController } from './mail.controller';
import { TrainingProgramsModule } from '../training-programs/training-programs.module';
import { MealPlansModule } from '../meal-plans/meal-plans.module';
import { ClientsModule } from '../clients/clients.module';

@Module({
  imports: [
    ConfigModule,
    TrainingProgramsModule,
    MealPlansModule,
    ClientsModule,
  ],
  providers: [
    MailService,
    MailTemplateService,
    PdfService,
    TrainingProgramMailService,
    MealPlanMailService,
  ],
  controllers: [MailController],
  exports: [MailService, TrainingProgramMailService, MealPlanMailService, PdfService],
})
export class MailModule {}

