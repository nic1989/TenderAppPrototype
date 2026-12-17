import { Module } from "@nestjs/common";

import { AiAgentController } from "./controllers/ai-agent.controller";
import { AiAgentService } from "./services/ai-agent.service";
import { AiToolsModule } from "@modules/ai-tools/ai-tools.module";

@Module({
    imports: [AiToolsModule],
    controllers: [AiAgentController],
    providers: [AiAgentService],
    exports: [AiAgentService]
})

export class AiAgentModule {}