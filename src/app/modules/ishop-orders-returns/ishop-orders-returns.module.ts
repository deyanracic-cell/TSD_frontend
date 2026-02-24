import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../shared/shared.module';
import { AvailableOrdersComponent } from "./components/available-orders/available-orders.component";
import { OrderReturnComponent } from "./components/order-return/order-return.component";
import { IshopOrdersReturnsRoutes } from './ishop-orders-returns.routes';
import { ApiService } from './services/api.service';
import { StoreService } from './services/store.service';
import { ChangeReturnTypeModalComponent } from './components/modals/change-return-type-modal/change-return-type-modal.component';

@NgModule(
  {
    imports: [
      CommonModule,
      SharedModule,
      RouterModule.forChild(IshopOrdersReturnsRoutes),
    ],
    declarations: [
      AvailableOrdersComponent,
      OrderReturnComponent,
      ChangeReturnTypeModalComponent,
    ],
    providers: [
      ApiService,
      StoreService
    ],
    entryComponents: [
      ChangeReturnTypeModalComponent
    ]
  })
export class IshopOrdersReturnsModule {}
