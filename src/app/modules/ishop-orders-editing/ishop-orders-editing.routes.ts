import {Route} from "@angular/router";
import {AvailableOrdersComponent} from "./components/available-orders/available-orders.component";
import {EditableOrderComponent} from "./components/editable-order/editable-order.component";

export const IshopOrdersEditingRoutes: Route[] = [
  {
    path: '',
    component: AvailableOrdersComponent,
  },
  {
    path: 'editable-order',
    component: EditableOrderComponent,
  }
];
