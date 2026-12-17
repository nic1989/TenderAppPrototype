import { tool } from "@langchain/core/tools";
import { z } from 'zod';
import { WeatherService } from "@modules/weather/weather.service";

export function createWeatherTool(weatherService: WeatherService) {
    return tool(
        async ({ city }) => {
            try {
                const weather = await weatherService.getCurrentWeather(city);
                return JSON.stringify(weather);
            } catch(error) {
                return error instanceof Error
                    ? `Weather lookup failed: ${error.message}`
                    : 'Unable to retrieve weather information.';
            }
        },
        {
            name: 'get_weather',
            description: 'Get current weather conditions for a city. Use this tool whenever user ask about weather, temparature, humidity, rainfall or wind conditions in a location.',
            schema: z.object({
                city: z.string().min(2).describe('City name, for example Ahmedabad, Mumbai, Delhi')
            })
        }
    )
}