import { Injectable, Logger } from '@nestjs/common';

interface GeocodingResponse {
  results?: Array<{
    name: string;
    country?: string;
    latitude: number;
    longitude: number;
  }>;
}

interface WeatherResponse {
  current?: {
    temperature_2m: number;
    relative_humidity_2m: number;
    apparent_temperature: number;
    is_day: number;
    precipitation: number;
    weather_code: number;
    wind_speed_10m: number;
    time: string;
  };
  timezone?: string;
}

@Injectable()
export class WeatherService {
  private readonly logger = new Logger(WeatherService.name);

  async getCurrentWeather(city: string) {
    try {
      // 1. Find the city's geographical coordinates.
      const geocodingUrl = new URL(
        'https://geocoding-api.open-meteo.com/v1/search',
      );

      geocodingUrl.search = new URLSearchParams({
        name: city,
        count: '1',
        language: 'en',
        format: 'json',
      }).toString();

      const geocodingResponse = await fetch(geocodingUrl);

      if (!geocodingResponse.ok) {
        throw new Error(
          `Geocoding API returned HTTP ${geocodingResponse.status}`,
        );
      }

      const geocodingData = (await geocodingResponse.json()) as GeocodingResponse;

      const location = geocodingData.results?.[0];

      if (!location) {
        throw new Error(`Could not find a location for "${city}".`);
      }

      // 2. Use the coordinates to retrieve current weather.
      const weatherUrl = new URL(
        'https://api.open-meteo.com/v1/forecast',
      );

      weatherUrl.search = new URLSearchParams({
        latitude: String(location.latitude),
        longitude: String(location.longitude),
        current: [
          'temperature_2m',
          'relative_humidity_2m',
          'apparent_temperature',
          'is_day',
          'precipitation',
          'weather_code',
          'wind_speed_10m',
        ].join(','),
        timezone: 'auto',
      }).toString();

      const weatherResponse = await fetch(weatherUrl);

      if (!weatherResponse.ok) {
        throw new Error(
          `Weather API returned HTTP ${weatherResponse.status}`,
        );
      }

      const weatherData = (await weatherResponse.json()) as WeatherResponse;

      const current = weatherData.current;

      if (!current) {
        throw new Error('Weather API did not return current weather data.');
      }

      // 3. Return a clean object instead of exposing the raw API response.
      return {
        city: location.name,
        country: location.country ?? 'Unknown',
        temperature: current.temperature_2m,
        feelsLike: current.apparent_temperature,
        humidity: current.relative_humidity_2m,
        windSpeed: current.wind_speed_10m,
        precipitation: current.precipitation,
        weatherCode: current.weather_code,
        isDay: current.is_day === 1,
        timezone: weatherData.timezone,
        observedAt: current.time,
      };
    } catch (error) {
      this.logger.error(
        `Failed to retrieve weather for ${city}`,
        error instanceof Error ? error.stack : String(error),
      );

      throw new Error(
        error instanceof Error
          ? error.message
          : 'Unable to retrieve weather information.',
      );
    }
  }
}