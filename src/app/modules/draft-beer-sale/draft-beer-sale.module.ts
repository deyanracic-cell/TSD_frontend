import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { SharedModule } from "../shared/shared.module";
import { RouterModule } from "@angular/router";
import { DraftBeerSaleRoutes } from "./draft-beer-sale.routes";
import { StartComponent } from "./components/start/start.component";
import { AngularSvgIconModule } from "angular-svg-icon";
import { StartTaskComponent } from "./components/start-task/start-task.component";
import { ScanningBarcodeComponent } from "./components/scanning/scanning.component";
import { apiService } from "./service/apiTask.service";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";

@NgModule({
  imports: [
    CommonModule,
    SharedModule,
    RouterModule.forChild(DraftBeerSaleRoutes),
    AngularSvgIconModule,
    ReactiveFormsModule,
    FormsModule,
  ],
  declarations: [StartComponent, StartTaskComponent, ScanningBarcodeComponent],

  providers: [apiService],
})
export class DraftBeerSaleModule {}
