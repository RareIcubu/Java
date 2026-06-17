import { Routes } from '@angular/router';

const routes: Routes = [
  {
    path: 'authority',
    data: { pageTitle: 'labApp.adminAuthority.home.title' },
    loadChildren: () => import('./admin/authority/authority.routes'),
  },
  {
    path: 'user-management',
    data: { pageTitle: 'userManagement.home.title' },
    loadChildren: () => import('./admin/user-management/user-management.routes'),
  },
  {
    path: 'car',
    data: { pageTitle: 'labApp.car.home.title' },
    loadChildren: () => import('./car/car.routes'),
  },
  {
    path: 'insurance',
    data: { pageTitle: 'labApp.insurance.home.title' },
    loadChildren: () => import('./insurance/insurance.routes'),
  },
  {
    path: 'client',
    data: { pageTitle: 'labApp.client.home.title' },
    loadChildren: () => import('./client/client.routes'),
  },
  {
    path: 'rental',
    data: { pageTitle: 'labApp.rental.home.title' },
    loadChildren: () => import('./rental/rental.routes'),
  },
  {
    path: 'equipment',
    data: { pageTitle: 'labApp.equipment.home.title' },
    loadChildren: () => import('./equipment/equipment.routes'),
  },
  /* jhipster-needle-add-entity-route - JHipster will add entity modules routes here */
];

export default routes;
