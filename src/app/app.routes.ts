import { Routes } from '@angular/router';
import { CountryListComponent } from './country-list.component';
import { CountryDetailsComponent } from './country-details.component';

export const routes: Routes = [
  { path: '', component: CountryListComponent },
  { path: 'country/:code', component: CountryDetailsComponent },
  { path: '**', redirectTo: '' }
];
