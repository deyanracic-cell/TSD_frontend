import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReceiptWaresComponent } from './receipt-wares.component';
import { SharedModule } from '../shared/shared.module';
import { ReceiptWaresRoutingModule } from './receipt-wares.routing';
import {FormsModule, ReactiveFormsModule} from "@angular/forms";

import { StartMenuComponent } from './components/start-menu/start-menu.component';
import { СhoiceOrderConfirmationСomponent } from './components/choice-order-confirmation/choice-order-confirmation.component';
import { TransitionModalComponent } from './components/common/complete-modal/transition-modal.component';
import { OrderConfirmationListComponent } from './components/order-confirmation-list/order-confirmation-list.component';
import { СhoiceOrderConfirmationPalletsСomponent } from './components/choice-order-confirmation-pallets/choice-order-confirmation-pallets.component';
import { MainReceiptWaresComponent } from './components/main-receipt-wares/main-receipt-wares.component';
import { FinishReceiptComponent } from './components/finish-receipt/finish-receipt.component';
import { ReceiptWaresCalculatorComponent } from './components/receipt-wares-calculator/receipt-wares-calculator.component';
import { ReceiptWaresAlcoholCalculatorComponent } from './components/receipt-wares-alcohol-calculator/receipt-wares-alcohol-calculator.component';
import { PrintPriceTagModule } from '../print-price-tag/print-price-tag.module';
import { ReasonsDiscrepanciesComponent } from './components/reasons-discrepancies/reasons-discrepancies.component';
import { CompleteButtonComponent } from './components/common/complete-button/complete-button.component';
import { AnomaliesModalComponent } from './components/choice-order-confirmation-pallets/anomalies-modal/anomalies-modal.component';
import { ErrorTasksComponent } from "./components/error-tasks/error-tasks.component";
import { MenuReceiptComponent } from './components/menu-receipt/menu-receipt.component';
import { CompleteModalComponent } from './components/supplier-arrival-time/complete-modal/complete-modal.component';
import { SupplierArrivalTimeMainComponent } from './components/supplier-arrival-time/supplier-arrival-time-main/supplier-arrival-time-main.component';
import { SupplierSearchComponent } from './components/supplier-arrival-time/supplier-search/supplier-search.component';


@NgModule({
  declarations: [
    ReceiptWaresComponent,
    StartMenuComponent,
    СhoiceOrderConfirmationСomponent,
    TransitionModalComponent,
    OrderConfirmationListComponent,
    СhoiceOrderConfirmationPalletsСomponent,
    MainReceiptWaresComponent,
    FinishReceiptComponent,
    ReceiptWaresCalculatorComponent,
    ReceiptWaresAlcoholCalculatorComponent,
    ReasonsDiscrepanciesComponent,
    CompleteButtonComponent,
    AnomaliesModalComponent,
    ErrorTasksComponent,
    MenuReceiptComponent,
    CompleteModalComponent,
    SupplierArrivalTimeMainComponent,
    SupplierSearchComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    ReceiptWaresRoutingModule,
    PrintPriceTagModule,
    ReactiveFormsModule,
    FormsModule

  ],
  entryComponents: [
    TransitionModalComponent, AnomaliesModalComponent, CompleteModalComponent
  ]
})
export class ReceiptWaresModule { }
