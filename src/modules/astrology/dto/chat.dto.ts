import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsIn,
  IsString,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { CHAT_LIMITS } from '../constants';

export class ChatTurnDto {
  @ApiProperty({ enum: ['user', 'assistant'] })
  @IsIn(['user', 'assistant'])
  role: 'user' | 'assistant';

  @ApiProperty({ maxLength: CHAT_LIMITS.maxCharsPerTurn })
  @IsString()
  @MinLength(1)
  @MaxLength(CHAT_LIMITS.maxCharsPerTurn)
  text: string;
}

export class AstroChatDto {
  @ApiProperty({
    type: [ChatTurnDto],
    description: 'The conversation so far, oldest first, ending with the new user question',
  })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(CHAT_LIMITS.maxTurns)
  @ValidateNested({ each: true })
  @Type(() => ChatTurnDto)
  messages: ChatTurnDto[];
}
