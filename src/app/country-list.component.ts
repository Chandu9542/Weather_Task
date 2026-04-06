import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

interface Country {
  cca3: string;
  name: { common: string };
  flags: { png?: string; svg?: string };
  region: string;
  capital?: string[];
  population: number;
}

@Component({
  selector: 'country-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './country-list.component.html',
  styleUrls: ['./country-list.component.css']
})
export class CountryListComponent implements OnInit {
  countries = signal<Country[]>([]);
  query = '';
  loading = signal(true);
  error = signal('');

  protected getFlagUrl(country: Country) {
    return country.flags.svg || country.flags.png || '';
  }

  get filteredCountries() {
    const search = this.query.trim().toLowerCase();
    return this.countries().filter((country) => {
      if (!search) return true;
      const name = country.name.common.toLowerCase();
      const region = country.region?.toLowerCase() || '';
      const capital = country.capital?.join(' ').toLowerCase() || '';
      return name.includes(search) || region.includes(search) || capital.includes(search);
    });
  }

  ngOnInit() {
    fetch('https://restcountries.com/v3.1/all?fields=name,flags,region,capital,population,cca3')
      .then(async (response) => {
        if (!response.ok) throw new Error('Failed to load countries.');
        const data = await response.json();
        const countries = (data as Country[])
          .filter((country) => country.name?.common)
          .sort((a, b) => a.name.common.localeCompare(b.name.common));
        this.countries.set(countries);
      })
      .catch((err) => this.error.set(String(err)))
      .finally(() => this.loading.set(false));
  }
}
