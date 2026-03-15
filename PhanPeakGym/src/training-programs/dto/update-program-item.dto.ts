import { PartialType } from '@nestjs/swagger';
import { CreateProgramItemDto } from './create-program-item.dto';

export class UpdateProgramItemDto extends PartialType(CreateProgramItemDto) {}

