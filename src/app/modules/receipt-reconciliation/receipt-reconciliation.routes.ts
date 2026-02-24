import {Route} from "@angular/router";
import {ListWaresComponent} from "./components/list-wares/list-wares.component";
import {ScanTEComponent} from "./components/scan-te/scan-te.component";

export const receiptReconciliationRoutes: Route[] = [

  {
    path : '',
    component: ScanTEComponent,
  },
  {
    path: 'list',
    component: ListWaresComponent,
  },
];
