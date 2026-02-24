import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { MovingRoutingModule } from './moving-routing.module';
import { MovingComponent } from './moving.component';
import { MenuComponent } from './components/menu/menu.component';
import { MaterialModule } from "../material-module/material.module";
import { SharedModule } from "../shared/shared.module";
import { SaleHmHmProductionComponent } from './components/sale-hm-hm-production/sale-hm-hm-production.component';
import { MainProductionComponent } from './components/sale-hm-hm-production/components/main-production/main-production.component';
import { DocumentSelectionComponent } from './components/sale-hm-hm-production/components/document-selection/document-selection.component';
import { ProductionListComponent } from './components/sale-hm-hm-production/components/production-list/production-list.component';
import { CompleteProductionComponent } from './components/sale-hm-hm-production/components/complete-production/complete-production.component';
import { PrintProductionComponent } from './components/sale-hm-hm-production/components/print-production/print-production.component';
import { ConfirmModalComponent } from './components/common/confirm-modal/confirm-modal.component';
import { SaleHmHmWareComponent } from './components/sale-hm-hm-ware/sale-hm-hm-ware.component';
import { WaresListComponent } from './components/sale-hm-hm-ware/components/wares-list/wares-list.component';
import { CompleteWareComponent } from './components/sale-hm-hm-ware/components/complete-ware/complete-ware.component';
import { CancelModeComponent } from './components/sale-hm-hm-ware/components/complete-ware/modals/cancel-mode/cancel-mode.component';
import { CancelModeCompleteComponent } from './components/sale-hm-hm-ware/components/complete-ware/modals/cancel-mode-complete/cancel-mode-complete.component';
import { PrintWareComponent } from './components/sale-hm-hm-ware/components/print-ware/print-ware.component';
import { HmSelectionWareComponent } from './components/sale-hm-hm-ware/components/hm-selection-ware/hm-selection-ware.component';
import { CancelModeScanAnotherPalletComponent } from './components/sale-hm-hm-ware/components/complete-ware/modals/cancel-mode-scan-another-pallet/cancel-mode-scan-another-pallet.component';
import { HttpClientModule } from '@angular/common/http';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { MercuryWaresComponent } from './components/common/mercury-wares/mercury-wares.component';


@NgModule({
  imports: [
    CommonModule,
    MovingRoutingModule,
    MaterialModule,
    SharedModule,
    HttpClientModule,
    AngularSvgIconModule.forRoot()

  ],
  declarations: [
    MovingComponent,
    MenuComponent,
    SaleHmHmProductionComponent,
    MainProductionComponent,
    DocumentSelectionComponent,
    ProductionListComponent,
    CompleteProductionComponent,
    PrintProductionComponent,
    ConfirmModalComponent,
    SaleHmHmWareComponent,
    WaresListComponent,
    CompleteWareComponent,
    CancelModeComponent,
    CancelModeCompleteComponent,
    PrintWareComponent,
    HmSelectionWareComponent,
    CancelModeScanAnotherPalletComponent,
    MercuryWaresComponent
  ],
  entryComponents: [
    ConfirmModalComponent,
    CancelModeComponent,
    CancelModeCompleteComponent,
    CancelModeScanAnotherPalletComponent
  ]
})
export class MovingModule { }
