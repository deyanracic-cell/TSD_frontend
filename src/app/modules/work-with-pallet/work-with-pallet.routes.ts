import { WorkWithPalletComponent } from './components/work-with-pallet.component';
import { WorkWithPalletScanComponent } from './components/scanner/scanner.component';
import { WorkWithPalletWaresScanComponent } from './components/wares-and-site-scanner/wares-and-site-scanner.component';
import { WorkWithPalletPalletToPalletComponent } from './components/pallet-to-pallet/pallet-to-pallet.component';
import { WorkWithPalletPalletScanComponent } from './components/pallet-scan/pallet-scan.component';
import { WorkWithPalletPalletToSiteComponent } from './components/pallet-to-site/pallet-to-site.component';
import { Route } from '@angular/router';
import { WorkWithPalletMixComponent } from './components/work-with-pallet-mix/work-with-pallet-mix.component';
import { WorkWithPalletContainerComponent } from './components/work-with-pallet-container/work-with-pallet-container.component';
import { WorkWithPalletTasksComponent } from './components/work-with-pallet-tasks/work-with-pallet-tasks.component';
import { WorkWithPalletMixPrintComponent } from './components/work-with-pallet-mix-print/work-with-pallet-mix-print.component';
import { WorkWithPalletMixContainerComponent } from './components/work-with-pallet-mix-container/work-with-pallet-mix-container.component';
import { WorkWithPalletMixSplitComponent } from './components/work-with-pallet-mix-split/work-with-pallet-mix-split.component';

export const WorkWithPalletRoutes: Route[] = [
  {
    path: '',
    component: WorkWithPalletComponent,
    children: [
      {
        path: '',
        redirectTo: 'scanner',
        pathMatch: 'full'
      },
      {
        path: 'scanner',
        component: WorkWithPalletContainerComponent,
        children: [
          {
            path: '',
            component: WorkWithPalletScanComponent,
          },
          {
            path: 'pallet-scanner',
            component: WorkWithPalletPalletScanComponent
          },
          {
            path: 'wares-scanner',
            component: WorkWithPalletWaresScanComponent
          },
          {
            path: 'pallet-to-pallet',
            component: WorkWithPalletPalletToPalletComponent
          },
          {
            path: 'pallet-to-site',
            component: WorkWithPalletPalletToSiteComponent
          },
        ],
      },
      {
        path: 'tasks',
        component: WorkWithPalletTasksComponent,
      },
      {
        path: 'mix',
        component: WorkWithPalletMixContainerComponent,
        children: [
          {
            path: '',
            component: WorkWithPalletMixComponent,
          },
          {
            path: 'print',
            component: WorkWithPalletMixPrintComponent,
          },
          {
            path: 'split',
            component: WorkWithPalletMixSplitComponent,
          },
        ]
      },
    ],
  }
];
