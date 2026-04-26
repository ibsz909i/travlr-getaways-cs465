import { Routes } from '@angular/router';
import { Login } from './components/login/login';
import { TripForm } from './components/trip-form/trip-form';
import { TripList } from './components/trip-list/trip-list';
import { adminAuthGuard } from './guards/admin-auth.guard';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'trips',
  },
  {
    path: 'login',
    component: Login,
    title: 'Travlr Admin - Login',
  },
  {
    path: 'trips',
    component: TripList,
    canActivate: [adminAuthGuard],
    title: 'Travlr Admin - Trips',
  },
  {
    path: 'trips/new',
    component: TripForm,
    canActivate: [adminAuthGuard],
    title: 'Travlr Admin - Add Trip',
  },
  {
    path: 'trips/:tripCode/edit',
    component: TripForm,
    canActivate: [adminAuthGuard],
    title: 'Travlr Admin - Edit Trip',
  },
  {
    path: '**',
    redirectTo: 'login',
  },
];
