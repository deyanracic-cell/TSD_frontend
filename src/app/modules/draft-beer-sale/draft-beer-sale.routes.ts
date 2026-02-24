import { Route } from "@angular/router";
import { StartComponent } from "./components/start/start.component";
import { StartTaskComponent } from "./components/start-task/start-task.component";
import { ScanningBarcodeComponent } from "./components/scanning/scanning.component";

export const DraftBeerSaleRoutes: Route[] = [
  {
    path: "",
    component: StartComponent,
  },
  {
    path: "start",
    component: StartTaskComponent,
  },
  {
    path: "scanner",
    component: ScanningBarcodeComponent,
  },
];
