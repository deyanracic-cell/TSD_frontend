import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StartPopolnenieComponent } from './components/start-popolnenie/start-popolnenie.component';
import { RouterModule } from "@angular/router";
import { PopolnenieRoutes } from "./popolnenie.routes";
import { SharedModule } from "../shared/shared.module";
import { FormsModule } from "@angular/forms";
import { TasksComponent } from './components/tasks/tasks.component';
import { GetDataService } from "./services/get-data.service";
import { PopolnenieService } from "./services/popolnenie.service";
import { PopolnenieHeaderComponent } from './components/popolnenie-header/popolnenie-header.component';
import { PickProductComponent } from './components/pick-product/pick-product.component';
import { RoutesComponent } from './components/routes/routes.component';

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(PopolnenieRoutes),
    SharedModule,
    FormsModule,
  ],
  declarations: [
    StartPopolnenieComponent,
    TasksComponent,
    PopolnenieHeaderComponent,
    PickProductComponent,
    RoutesComponent,
  ],
  providers: [
    GetDataService,
    PopolnenieService,
    PopolnenieHeaderComponent
  ]
})
export class PopolnenieModule { }
