import {NgModule} from "@angular/core";
import {CommonModule} from "@angular/common";
import {SharedModule} from "../shared/shared.module";
import {RouterModule} from "@angular/router";
import {IshopOrdersEditingRoutes} from "./ishop-orders-editing.routes";
import {AvailableOrdersComponent} from "./components/available-orders/available-orders.component";
import {ApiService} from "./services/api.service";
import {StoreService} from "./services/store.service";
import {EditableOrderComponent} from "./components/editable-order/editable-order.component";
import {ScanMarkedWareComponent} from "./components/modals/scan-marked-ware.component";

@NgModule(
  {
    imports: [
      CommonModule,
      SharedModule,
      RouterModule.forChild(IshopOrdersEditingRoutes),
    ],
    declarations: [
      AvailableOrdersComponent,
      EditableOrderComponent,
      ScanMarkedWareComponent,
    ],
    providers: [
      ApiService,
      StoreService
    ],
    entryComponents: [
      ScanMarkedWareComponent,
    ]
  })
export class IshopOrdersEditingModule {
}
