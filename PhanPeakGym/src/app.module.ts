import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { APP_PIPE, APP_INTERCEPTOR, APP_FILTER } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { I18nModule, I18nJsonLoader } from 'nestjs-i18n';
import { getDatabaseConfig } from './config/database.config';
import { i18nConfig } from './config/i18n.config';
import { TransformResponseInterceptor } from './common/interceptors/transform-response.interceptor';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';

// Modules
import { UsersModule } from './users/users.module';
import { ClientsModule } from './clients/clients.module';
import { PackagesModule } from './packages/packages.module';
import { ContractsModule } from './contracts/contracts.module';
import { ExercisesModule } from './exercises/exercises.module';
import { TrainingProgramsModule } from './training-programs/training-programs.module';
import { TrainingLogsModule } from './training-logs/training-logs.module';
import { MealPlansModule } from './meal-plans/meal-plans.module';
import { CheckinsModule } from './checkins/checkins.module';
import { RevenueReportsModule } from './revenue-reports/revenue-reports.module';
import { AuthModule } from './auth/auth.module';
import { MailModule } from './mail/mail.module';
import { DashboardModule } from './dashboard/dashboard.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: process.env.NODE_ENV === 'production' ? '.env.production' : '.env',
    }),
    I18nModule.forRoot({
      ...i18nConfig,
      loader: I18nJsonLoader,
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: getDatabaseConfig,
      inject: [ConfigService],
    }),
    UsersModule,
    ClientsModule,
    PackagesModule,
    ContractsModule,
    ExercisesModule,
    TrainingProgramsModule,
    TrainingLogsModule,
    MealPlansModule,
    CheckinsModule,
    RevenueReportsModule,
    AuthModule,
    MailModule,
    DashboardModule,
  ],
  controllers: [],
  providers: [
    {
      provide: APP_PIPE,
      useClass: ValidationPipe,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: TransformResponseInterceptor,
    },
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
  ],
})
export class AppModule {}

