import { Route } from '@angular/router';
import { SimpleInventoryComponent } from './simple-inventory.component';
import {SimpleInventoryMenuComponent} from "./components/simple-inventory-menu/simple-inventory-menu.component";
import {SimpleInventorySegmentComponent} from "./components/simple-inventory-segment/simple-inventory-segment.component";
import {SimpleInventoryBaseComponent} from "./components/simple-inventory-base/simple-inventory-base.component";

export const SimpleInventoryRoutes: Route[] = [
  {
    path: '',
    component: SimpleInventoryComponent,
  },
  {
    path: 'menu-inventory',
    component: SimpleInventoryMenuComponent,
  },
  {
    path: 'segment',
    component: SimpleInventorySegmentComponent,
  },
  {
    path: 'base',
    component: SimpleInventoryBaseComponent,
  },
];
