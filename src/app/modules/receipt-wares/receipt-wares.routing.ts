import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ReceiptWaresComponent } from './receipt-wares.component';
import { СhoiceOrderConfirmationСomponent } from './components/choice-order-confirmation/choice-order-confirmation.component';
import { StartMenuComponent } from './components/start-menu/start-menu.component';
import { OrderConfirmationListComponent } from './components/order-confirmation-list/order-confirmation-list.component';
import { СhoiceOrderConfirmationPalletsСomponent } from './components/choice-order-confirmation-pallets/choice-order-confirmation-pallets.component';
import { MainReceiptWaresComponent } from './components/main-receipt-wares/main-receipt-wares.component';
import { FinishReceiptComponent } from './components/finish-receipt/finish-receipt.component';
import { ReceiptWaresCalculatorComponent } from './components/receipt-wares-calculator/receipt-wares-calculator.component';
import { ReceiptWaresAlcoholCalculatorComponent } from './components/receipt-wares-alcohol-calculator/receipt-wares-alcohol-calculator.component';
import { ReasonsDiscrepanciesComponent } from './components/reasons-discrepancies/reasons-discrepancies.component'
import { ErrorTasksComponent } from "./components/error-tasks/error-tasks.component";
import {MenuReceiptComponent} from "./components/menu-receipt/menu-receipt.component";
import {
  SupplierArrivalTimeMainComponent
} from "./components/supplier-arrival-time/supplier-arrival-time-main/supplier-arrival-time-main.component";


const routes: Routes = [
  {
    component: ReceiptWaresComponent,
    path: '',
    children: [
      {
        path: 'start-menu',
        component: StartMenuComponent
      },
      {
        path: 'choice-order-confirmation',
        component: СhoiceOrderConfirmationСomponent
      },
      {
        path: 'order-confirmation-list',
        component: OrderConfirmationListComponent
      },
      {
        path: 'order-confirmation-pallets',
        component: СhoiceOrderConfirmationPalletsСomponent
      },
      {
        path: 'menu-receipt',
        component: MenuReceiptComponent
      },
      {
        path: 'arrivalsupplier',
        component: SupplierArrivalTimeMainComponent
      },
      {
        path: 'main-receipt-wares',
        component: MainReceiptWaresComponent
      },
      {
        path: 'finish-receipt',
        component: FinishReceiptComponent
      },
      {
        path: 'receipt-wares-calculator',
        component: ReceiptWaresCalculatorComponent
      },
      {
        path: 'receipt-wares-alcohol-calculator',
        component: ReceiptWaresAlcoholCalculatorComponent
      },
      {
        path: 'reasons-discrepancies',
        component: ReasonsDiscrepanciesComponent
      },
      {
        path: '',
        redirectTo: 'start-menu',
        pathMatch: 'full'
      },
      {
        path: 'error-tasks',
        component: ErrorTasksComponent
      }
    ]

  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [ RouterModule ]
})
export class ReceiptWaresRoutingModule { }
