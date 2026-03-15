import { PartialType } from '@nestjs/swagger';
import { CreateTrainingLogDto } from './create-training-log.dto';

export class UpdateTrainingLogDto extends PartialType(CreateTrainingLogDto) {}

