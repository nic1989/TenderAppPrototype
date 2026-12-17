import { Get, Body, Controller, Post, UsePipes, ValidationPipe } from "@nestjs/common";
import { AiAgentService } from "../services/ai-agent.service";
import { AgentQueryDto } from "../dto/agent-query.dto";

@Controller('ai-agent')
export class AiAgentController {
    constructor (
        private readonly aiAgentService: AiAgentService
    ) {}

    @Post('chat')
    async chat(@Body() dto: AgentQueryDto) {
        const result = await this.aiAgentService.chat(dto.message);
        return {
            success: true,
            data: result
        }
    }
}