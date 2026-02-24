import { Route } from "@angular/router";
import { WorkshopAccountingComponent } from "./components/workshop-accounting/workshop-accounting.component";
import { WorkshopSelectComponent } from "./components/workshop-select/workshop-select.component";
import { WorkshopSelectProductComponent } from "./components/workshop-selectproduct/workshop-selectproduct.component";
import { WorkshopReleaseProductComponent } from "./components/workshop-release/workshop-release.component";

export const WorkshopAccountingRoutes: Route[] = [
  {
    path: "",
    component: WorkshopAccountingComponent,
  },
  {
    path: "selectShop",
    component: WorkshopSelectComponent,
  },
  {
    path: "selectProduct",
    component: WorkshopSelectProductComponent,
  },
  {
    path: "releaseProduct",
    component: WorkshopReleaseProductComponent,
  },
];
