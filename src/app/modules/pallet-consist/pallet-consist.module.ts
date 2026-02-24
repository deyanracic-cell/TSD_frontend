import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { PalletConsistRoutes } from './pallet-consist.routes';

import { SharedModule } from '../shared/shared.module';

import { PalletConsistComponent } from './components/pallet-consist.component';

import { ConsistPipe } from './pipes/consist.pipe';

import { PalletConsistService } from './services/pallet-consist.service';
import { PalletConsistTaskConfirmComponent } from './components/modal/pallet-consist-task-confirm/pallet-consist-task-confirm.component';
import { PalletConsistReconciliationComponent } from './components/pallet-consist-reconciliation/pallet-consist-reconciliation.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild(PalletConsistRoutes),
    SharedModule
  ],
  declarations: [
    PalletConsistComponent,

    ConsistPipe,

    PalletConsistTaskConfirmComponent,

    PalletConsistReconciliationComponent
  ],
  providers: [
    PalletConsistService,
    DatePipe,
  ],
  entryComponents: [
    PalletConsistTaskConfirmComponent
  ]
})
export class PalletConsistModule { }
