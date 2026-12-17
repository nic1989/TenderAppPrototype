import { Injectable } from '@nestjs/common';

import { calculatorTool } from '../tools/calculator.tool';
import { createWeatherTool } from '../tools/weather.tool';
import { WeatherService } from '@modules/weather/weather.service';

@Injectable()
export class AiToolsService {
  constructor(
    private readonly weatherService: WeatherService
  ) {}

  getTools() {
    const weatherTool = createWeatherTool(this.weatherService)
    return [
      calculatorTool,
      weatherTool
    ];
  }
}
