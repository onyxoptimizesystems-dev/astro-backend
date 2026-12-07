import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class MilanQueryDto {
  @ApiProperty({ format: 'uuid', description: "The boy's saved birth profile" })
  @IsUUID()
  boyProfileId: string;

  @ApiProperty({ format: 'uuid', description: "The girl's saved birth profile" })
  @IsUUID()
  girlProfileId: string;
}
