import { Route } from "@angular/router";
import { AvailableOrdersComponent } from "./components/available-orders/available-orders.component";
import { OrderReturnComponent } from "./components/order-return/order-return.component";

export const IshopOrdersReturnsRoutes: Route[] = [
    {
        path: '',
        component: AvailableOrdersComponent,
    },
    {
        path: 'order-return',
        component: OrderReturnComponent,
    },
];
