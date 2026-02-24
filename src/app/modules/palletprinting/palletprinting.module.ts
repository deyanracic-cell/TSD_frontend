import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PalletprintingComponent } from './components/palletprinting/palletprinting.component';
import { RouterModule } from "@angular/router";
import { PalletPrintingRoutes } from "./palletprinting.routes";
import { SharedModule } from "../shared/shared.module";

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(PalletPrintingRoutes),
    SharedModule
  ],
  declarations: [PalletprintingComponent]
})
export class PalletPrintingModule { }
