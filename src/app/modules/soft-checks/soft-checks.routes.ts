import { ModuleWithProviders } from '@angular/core';
import { RouterModule } from '@angular/router';

import { SoftChecksComponent } from './components/soft-checks/soft-checks.component';
import { CheckListComponent } from './components/check-list/check-list.component';
import { WaresListComponent } from './components/wares-list/wares-list.component';
import { WaresComponent } from './components/wares/wares.component';
import { BarcodeScreenComponent } from './components/barcode-screen/barcode-screen.component'
import { ViewCheckComponent } from './components/view-check/view-check.component'


import { CheckModuleAvailableGuardService } from '../shared/services/check-module-available-guard.service';

const routes = [
  {
    path: '',
    component: SoftChecksComponent
  },
  {
    path: 'check-list',
    component: CheckListComponent
  },
  {
    path: 'wares-list',
    component: WaresListComponent
  },
  {
    path: 'wares',
    component: WaresComponent
  },
  {
    path: 'barcode-screen/:barcode',
    component: BarcodeScreenComponent
  },
  {
    path: 'view-check/:barcode/:id',
    component: ViewCheckComponent
  }
];

export const routing: ModuleWithProviders = RouterModule.forChild(routes);
