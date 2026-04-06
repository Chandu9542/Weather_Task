import { Component, computed, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';

interface CountryDetail {
  name: { common: string };
  flags: { png?: string; svg?: string };
  region: string;
  subregion?: string;
  capital?: string[];
  population: number;
  currencies?: Record<string, { name: string; symbol: string }>;
  capitalInfo?: { latlng?: [number, number] };
}

interface WeatherInfo {
  temperature: number;
  windspeed: number;
  weather: string;
}

@Component({
  selector: 'country-details',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './country-details.component.html',
  styleUrls: ['./country-details.component.css']
})
export class CountryDetailsComponent {
  country = signal<CountryDetail | null>(null);
  loading = signal(true);
  weatherLoading = signal(false);
  error = signal('');
  weather = signal<WeatherInfo | null>(null);

  constructor(private route: ActivatedRoute, private router: Router) {
    this.loadCountry();
  }

  private loadCountry() {
    const code = this.route.snapshot.paramMap.get('code');
    if (!code) {
      this.error.set('Country code is missing.');
      this.loading.set(false);
      return;
    }

    fetch(`https://restcountries.com/v3.1/alpha/${code}?fields=name,flags,region,subregion,capital,population,currencies,capitalInfo`)
      .then(async (response) => {
        if (!response.ok) throw new Error('Failed to load country details.');
        const result = await response.json();
        const country = (Array.isArray(result) ? result[0] : result) as CountryDetail;
        this.country.set(country);
        if (country.capital && country.capital.length && country.capitalInfo?.latlng?.length === 2) {
          this.loadWeather(country.capitalInfo.latlng[0], country.capitalInfo.latlng[1]);
        }
      })
      .catch((err) => this.error.set(String(err)))
      .finally(() => this.loading.set(false));
  }

  private loadWeather(lat: number, lon: number) {
    this.weatherLoading.set(true);
    fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&timezone=auto`)
      .then(async (response) => {
        if (!response.ok) throw new Error('Cannot fetch weather data.');
        const data = await response.json();
        const current = data.current_weather;
        if (!current) throw new Error('No weather data available.');
        this.weather.set({
          temperature: current.temperature,
          windspeed: current.windspeed,
          weather: this.mapWeatherCode(current.weathercode)
        });
      })
      .catch((err) => this.error.set(String(err)))
      .finally(() => this.weatherLoading.set(false));
  }

  get currenciesDisplay() {
    const currencies = this.country()?.currencies;
    if (!currencies) return 'Unavailable';
    return Object.values(currencies)
      .map((cur) => `${cur.name} (${cur.symbol || ''})`.trim())
      .join(', ');
  }

  protected readonly getCapital = computed(() => this.country()?.capital?.[0] ?? 'Unknown');

  protected getFlagUrl(country: CountryDetail | null) {
    return country?.flags?.svg || country?.flags?.png || '';
  }

  private mapWeatherCode(code: number) {
    const map: Record<number, string> = {
      0: 'Clear sky',
      1: 'Mainly clear',
      2: 'Partly cloudy',
      3: 'Overcast',
      45: 'Fog',
      48: 'Depositing rime fog',
      51: 'Light drizzle',
      53: 'Moderate drizzle',
      55: 'Dense drizzle',
      56: 'Freezing drizzle',
      57: 'Dense freezing drizzle',
      61: 'Slight rain',
      63: 'Moderate rain',
      65: 'Heavy rain',
      66: 'Freezing rain',
      67: 'Heavy freezing rain',
      71: 'Slight snow',
      73: 'Moderate snow',
      75: 'Heavy snow',
      77: 'Snow grains',
      80: 'Rain showers',
      81: 'Moderate rain showers',
      82: 'Violent rain showers',
      85: 'Snow showers',
      86: 'Heavy snow showers',
      95: 'Thunderstorm',
      96: 'Thunderstorm with hail',
      99: 'Thunderstorm with heavy hail'
    };
    return map[code] || 'Unknown weather';
  }

  onBack() {
    this.router.navigate(['/']);
  }
}
