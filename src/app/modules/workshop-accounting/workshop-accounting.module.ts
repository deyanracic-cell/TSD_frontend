import {NgModule} from "@angular/core";
import {CommonModule} from "@angular/common";
import {RouterModule} from "@angular/router";
import {SharedModule} from "../shared/shared.module";
import {WorkshopAccountingRoutes} from "./workshop-accounting.routes";
import {WorkshopAccountingComponent} from "./components/workshop-accounting/workshop-accounting.component";
import {WorkshopSelectComponent} from "./components/workshop-select/workshop-select.component";
import {WorkshopAccountingApiService} from "./services/workshop-accounting-api.service";
import {WorkshopSelectProductComponent} from "./components/workshop-selectproduct/workshop-selectproduct.component";
import {WorkshopReleaseProductComponent} from "./components/workshop-release/workshop-release.component";
import {WorkshopReleaseOutWorkshopComponent} from "./components/workshop-release/workshop-releaseOutWorkshop/workshop-releaseOutWorkshop.component";
import {WorkshopAccountingDataService} from "./services/workshop-accounting-data.service";
import {NavigatorService} from "./services/navigate.service";

@NgModule({
  imports: [
    CommonModule,
    SharedModule,
    RouterModule.forChild(WorkshopAccountingRoutes),
  ],
  declarations: [
    WorkshopAccountingComponent,
    WorkshopSelectComponent,
    WorkshopSelectProductComponent,
    WorkshopReleaseProductComponent,
    WorkshopReleaseOutWorkshopComponent,
  ],
  providers: [WorkshopAccountingApiService, WorkshopAccountingDataService, NavigatorService],
})
export class WorkshopAccountingModule {}
