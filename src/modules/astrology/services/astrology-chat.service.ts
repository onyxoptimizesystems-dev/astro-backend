import { BadRequestException, Injectable } from '@nestjs/common';
import { AuthUser } from '../../../common/interfaces/jwt-payload.interface';
import { ClaudeService } from '../../../shared/ai/claude.service';
import { CHAT_SYSTEM_PROMPT } from '../constants';
import { AstroChatDto } from '../dto';
import { chartBrief } from '../engine/chat-context';
import { buildKundali } from '../engine/kundali.builder';
import { AstroChatReply } from '../interfaces/chat.interface';
import { AstrologyProfilesService } from './astrology-profiles.service';

/** AI chat grounded in one saved profile's computed chart. Stateless: the app sends the history. */
@Injectable()
export class AstrologyChatService {
  constructor(
    private readonly profiles: AstrologyProfilesService,
    private readonly claude: ClaudeService,
  ) {}

  async ask(user: AuthUser, profileId: string, dto: AstroChatDto): Promise<AstroChatReply> {
    const turns = dto.messages;
    if (turns[0].role !== 'user' || turns[turns.length - 1].role !== 'user') {
      throw new BadRequestException('The conversation must start and end with a user message');
    }
    const p = await this.profiles.findAccessible(user, profileId);
    const kundali = buildKundali({
      profileId: p.id,
      name: p.name,
      utcMs: p.birthUtc.getTime(),
      latitude: p.latitude,
      longitude: p.longitude,
      timeZone: p.timezone,
    });
    const today = new Intl.DateTimeFormat('en-CA', { timeZone: p.timezone }).format(new Date());
    const system = `${CHAT_SYSTEM_PROMPT}\n\n<chart>\n${chartBrief(kundali, {
      birthDateTime: p.birthDateTime,
      place: p.place,
      today,
    })}\n</chart>`;
    const { text, model } = await this.claude.reply({ system, turns });
    return { reply: text, model };
  }
}
