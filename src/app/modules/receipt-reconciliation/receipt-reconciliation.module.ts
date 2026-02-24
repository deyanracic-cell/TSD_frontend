import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ScanTEComponent } from './components/scan-te/scan-te.component';
import { ListWaresComponent } from './components/list-wares/list-wares.component';
import {RouterModule} from "@angular/router";
import {receiptReconciliationRoutes} from "./receipt-reconciliation.routes";
import {SharedModule} from "../shared/shared.module";

@NgModule({
  declarations: [ScanTEComponent, ListWaresComponent],
  imports: [
    CommonModule,
    RouterModule.forChild(receiptReconciliationRoutes),
    SharedModule,
  ]
})
export class ReceiptReconciliationModule { }
