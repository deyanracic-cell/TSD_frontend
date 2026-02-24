import { ComplicatedInventoryComponent } from "./components/complicated-inventory/complicated-inventory.component";
import { StartComponent } from "./components/start/start.component";
import { LoadTasksComponent } from "./components/load-tasks/load-tasks.component";
import { ScannerComponent } from "./components/scanner/scanner.component";
import { ListComponent } from "./components/list/list.component";
import { SiteAndPalletComponent } from "./components/site-and-pallet/site-and-pallet.component";
import { ControlScannerComponent } from "./components/control-scanner/control-scanner.component";
import { ScannerInventoryOfMarkedGoodsComponent } from "./components/scanner/inventory-of-marked-goods/inventory-of-marked-goods.component";

export const routing = [
  {
    path: "",
    component: ComplicatedInventoryComponent,
  },
  {
    path: "start",
    component: StartComponent,
  },
  {
    path: "load-tasks",
    component: LoadTasksComponent,
  },
  {
    path: "scanner",
    component: ScannerComponent,
  },
  {
    component: ScannerInventoryOfMarkedGoodsComponent,
    path: "scanner-inventory-of-marked",
  },
  {
    path: "list",
    component: ListComponent,
  },
  {
    path: "site-and-pallet",
    component: SiteAndPalletComponent,
  },
  {
    path: "control-scanner",
    component: ControlScannerComponent,
  },
];
