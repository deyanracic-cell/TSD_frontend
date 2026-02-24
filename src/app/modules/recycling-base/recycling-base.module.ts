import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from "@angular/forms";
import { SharedModule } from "../shared/shared.module";
import {RecyclingRoutesModel} from "./recycling-base.routes";
import { ScanningWaresComponent } from './components/scanning-wares/scanning-wares.component';
import { TaskCreationComponent } from './components/task-creation/task-creation.component';
import { CheckTaskComponent } from './components/check-task/check-task.component';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { StartComponentComponent } from './start-component.component';

@NgModule({
  declarations: [ScanningWaresComponent, TaskCreationComponent, CheckTaskComponent, StartComponentComponent],
  imports: [
    CommonModule,
    FormsModule,
    RecyclingRoutesModel,
    SharedModule,
    AngularSvgIconModule.forRoot()
  ]
})
export class RecyclingBaseModule { }
