import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ScanningMarksComponent } from './components/scanning-marks/scanning-marks.component';
import { CheckTaskComponent } from './components/check-task/check-task.component';
import { StartTaskComponent } from './components/start-task/start-task.component';
import { SharedModule } from "../shared/shared.module";
import { StagingKegsRoutes } from './staging-kegs.routes';
import { RouterModule} from "@angular/router";
import { AngularSvgIconModule } from "angular-svg-icon";
import { WaitingPageComponent } from './components/waiting-page/waiting-page.component';
import { apiService } from "./service/apiTask.service";


@NgModule({
  declarations: [ScanningMarksComponent, CheckTaskComponent, StartTaskComponent, WaitingPageComponent],
    imports: [
        CommonModule,
        SharedModule,
        RouterModule.forChild(StagingKegsRoutes),
        AngularSvgIconModule,
    ],
  providers: [
    apiService
  ]
})
export class StagingKegsModule { }
