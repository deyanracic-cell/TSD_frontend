import { NgModule } from '@angular/core';
import { CommonModule } from "@angular/common";
import { SharedModule } from "../shared/shared.module";
import { KegsReportComponent } from "./kegs-report.component";
import { KegsReportRoutingModule } from "./kegs-report.routing";

@NgModule({
  imports: [
    CommonModule,
    SharedModule,
    KegsReportRoutingModule
  ],
  declarations: [
    KegsReportComponent
  ]
})
export class KegsReportModule { }