import { Injectable, InternalServerErrorException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { ChatGoogle } from '@langchain/google';
import { createAgent } from 'langchain';

import { AiToolsService } from "@modules/ai-tools/services/ai-tools.service";

@Injectable()
export class AiAgentService {
    private readonly model: ChatGoogle;
    private readonly agent: ReturnType<typeof createAgent>;
    private readonly modelName: string;

    constructor(
        private readonly configService: ConfigService,
        private readonly aiToolsService: AiToolsService
    ) {
        const apiKey = this.configService.get<string>('GEMINI_API_KEY');

        if (!apiKey) {
            throw new Error('GEMINI_API_KEY is missing from environment variables');
        }

        const modelName = this.configService.get<string>('LANGCHAIN_GEMINI_MODEL') ?? 'gemini-3.1-flash-lite';
        this.model = new ChatGoogle({
            model: modelName,
            apiKey,
            temperature: 0.3,
        });

        // Create an agent with an Gemini Model and Calculator tool
        this.agent = createAgent({
            model: this.model,
            tools: this.aiToolsService.getTools(),
            systemPrompt: `
                You are a helpful AI assistant.

                Available tools:

                1. Calculator: Use for mathematical calculations.

                2. Weather: Use for current weather information in a city.

                Instructions:
                - Use the calculator tool for calculations.
                - Use the weather tool for current weather questions.
                - Never invent current weather information.
                - If the user asks for general information, answer normally.
                - Clearly mention the location and units.
            `,
        });
    }

    async chat(message: string) {
        try {
            const response = await this.agent.invoke({
                messages: [
                    {
                        role: 'user',
                        content: message
                    }
                ]
            });

            // Inspect the agent's internal message
            console.log('\n========== AGENT EXECUTION TRACE ==========\n');
            console.dir(response.messages, {
                depth: null,
                colors: true,
            });
            console.log('\n========== END AGENT TRACE ==========\n');
            // End here

            const lastMessage = response.messages[response.messages.length - 1];

            const content = lastMessage.content;

            const answer =
                typeof content === 'string'
                    ? content
                    : JSON.stringify(content);

            return answer
        } catch (error) {
            console.error('LangChain Gemini error:', error);

            throw new InternalServerErrorException(
                'Unable to generate AI response',
            );
        }
    }
}