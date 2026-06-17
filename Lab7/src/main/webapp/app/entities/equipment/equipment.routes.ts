import { Routes } from '@angular/router';

import { ASC } from 'app/config/navigation.constants';
import { UserRouteAccessService } from 'app/core/auth/user-route-access.service';

import EquipmentResolve from './route/equipment-routing-resolve.service';

const equipmentRoute: Routes = [
  {
    path: '',
    loadComponent: () => import('./list/equipment').then(m => m.Equipment),
    data: {
      defaultSort: `id,${ASC}`,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: ':id/view',
    loadComponent: () => import('./detail/equipment-detail').then(m => m.EquipmentDetail),
    resolve: {
      equipment: EquipmentResolve,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: 'new',
    loadComponent: () => import('./update/equipment-update').then(m => m.EquipmentUpdate),
    resolve: {
      equipment: EquipmentResolve,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: ':id/edit',
    loadComponent: () => import('./update/equipment-update').then(m => m.EquipmentUpdate),
    resolve: {
      equipment: EquipmentResolve,
    },
    canActivate: [UserRouteAccessService],
  },
];

export default equipmentRoute;
