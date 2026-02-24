import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RootComponent } from './components/root/root.component';
import { AlertComponent } from './components/popup/alert/alert.component';
import { TasksListComponent } from './components/tasks-list/tasks-list.component';
import { TaskComponent } from './components/task/task.component';
import { FormsModule } from '@angular/forms';
import { SharedModule } from '../shared/shared.module';
import { RouterModule } from '@angular/router';
import { ExtractShipmentControlRoutes } from './routes';
import { ExtractShpmentControlStore } from './services/store';
import { ExtractShpmentControlService } from './services/local.service';
import { InputComponent } from './components/popup/input/input.component';

const entryComponents = [
  AlertComponent,
  InputComponent,
  TasksListComponent,
  TaskComponent
]

@NgModule({
  imports: [
    CommonModule,
    SharedModule,
    RouterModule.forChild(ExtractShipmentControlRoutes),
    FormsModule,
  ],
  declarations: [
    ...entryComponents,
    RootComponent,
  ],
  providers: [
    ExtractShpmentControlStore,
    ExtractShpmentControlService
  ],
  entryComponents,
})
export class ExtractshipmentcontrolModule { }
