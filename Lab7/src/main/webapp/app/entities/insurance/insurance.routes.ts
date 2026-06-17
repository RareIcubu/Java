import { Routes } from '@angular/router';

import { ASC } from 'app/config/navigation.constants';
import { UserRouteAccessService } from 'app/core/auth/user-route-access.service';

import InsuranceResolve from './route/insurance-routing-resolve.service';

const insuranceRoute: Routes = [
  {
    path: '',
    loadComponent: () => import('./list/insurance').then(m => m.Insurance),
    data: {
      defaultSort: `id,${ASC}`,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: ':id/view',
    loadComponent: () => import('./detail/insurance-detail').then(m => m.InsuranceDetail),
    resolve: {
      insurance: InsuranceResolve,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: 'new',
    loadComponent: () => import('./update/insurance-update').then(m => m.InsuranceUpdate),
    resolve: {
      insurance: InsuranceResolve,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: ':id/edit',
    loadComponent: () => import('./update/insurance-update').then(m => m.InsuranceUpdate),
    resolve: {
      insurance: InsuranceResolve,
    },
    canActivate: [UserRouteAccessService],
  },
];

export default insuranceRoute;
