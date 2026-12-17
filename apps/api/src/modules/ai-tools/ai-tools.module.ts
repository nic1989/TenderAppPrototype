import { Module } from "@nestjs/common";

import { AiToolsService } from "./services/ai-tools.service";
import { WeatherModule } from "@modules/weather/weather.module";

@Module({
    imports: [WeatherModule],
    providers: [AiToolsService],
    exports: [AiToolsService]
})

export class AiToolsModule {}