import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../shared/shared.module';
import { SoftChecksComponent } from './components/soft-checks/soft-checks.component';
import { CheckListComponent } from './components/check-list/check-list.component';
import { WaresListComponent } from './components/wares-list/wares-list.component';

import { routing } from './soft-checks.routes';
import { WaresComponent } from './components/wares/wares.component';

import { CartService } from './services/cart.service';

import { NgxBarcodeModule } from 'ngx-barcode';
import { BarcodeScreenComponent } from './components/barcode-screen/barcode-screen.component';
import { ViewCheckComponent } from './components/view-check/view-check.component';

@NgModule({
  imports: [
    CommonModule,
    SharedModule,
    routing,
    NgxBarcodeModule
  ],
  declarations: [SoftChecksComponent, CheckListComponent, WaresListComponent, WaresComponent, BarcodeScreenComponent, ViewCheckComponent],
  providers: [
    CartService
  ]
})
export class SoftChecksModule { }
