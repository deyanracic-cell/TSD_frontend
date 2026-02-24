import { PalletConsistComponent } from './components/pallet-consist.component';
import { PalletConsistReconciliationComponent } from './components/pallet-consist-reconciliation/pallet-consist-reconciliation.component';
import { Route } from '@angular/router';
import { PalletConsistReconciliationGuard } from './guards/pallet-consist-reconciliation.guard';

export const PalletConsistRoutes: Route[] = [
  // {
  //   path: 'palletconsist',
  //   children: [
      /*{
        path: '',
        component: PalletConsistComponent
      },*/
      {
        path : '',
        component: PalletConsistComponent,
      },
      {
        path: 'reconciliation',
        component: PalletConsistReconciliationComponent,
        canActivate: [PalletConsistReconciliationGuard],
      },
      /*{
        path: 'scanner',
        component: PalletConsistScannerComponent,
      },
      {
        path: 'pallet',
        component: PalletConsistPalletComponent
      },
      {
        path: 'sidesale',
        component: PalletConsistSidesaleComponent
      },
      {
        path: 'common-check',
        component: PalletConsistCheckComponent,
      }*/
  //   ]
  // }
];
