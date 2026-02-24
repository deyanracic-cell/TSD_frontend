import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DocsComponent } from './components/docs/docs.component';
import { TasksListComponent } from './components/tasks-list/tasks-list.component';
import { TaskComponent } from './components/task/task.component';
import { RootComponent } from './components/root/root.component';
import { RouterModule } from '@angular/router';
import { ShipmentControlRoutes } from './shipmentcontrol.routes';
import { ParthersComponent } from './components/parthers/parthers.component';
import { ShipmentcontrolService } from './services/shipmentcontrol.service';
import { ShipmentControlStore } from './helpers/shipmentcontrol.store';
import { FormsModule } from '@angular/forms';
import { SharedModule } from '../shared/shared.module';
import { AlertComponent } from './components/popup/alert/alert.component';

const entryComponents = [
  AlertComponent,
]

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    SharedModule,
    RouterModule.forChild(ShipmentControlRoutes)
  ],
  providers: [
    ShipmentcontrolService,
    ShipmentControlStore,
  ],
  declarations: [
    RootComponent,
    DocsComponent, 
    TasksListComponent, 
    TaskComponent,
    ParthersComponent,
    ...entryComponents
  ],
  entryComponents
})
export class ShipmentcontrolModule { }
