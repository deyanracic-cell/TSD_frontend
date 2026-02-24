import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RootComponent } from './components/root/root.component';
import { TaskComponent } from './components/task/task.component';
import { FormsModule } from '@angular/forms';
import { SharedModule } from '../shared/shared.module';
import { RouterModule } from '@angular/router';
import { ExtractShipmentControlRoutes } from './routes';
import { PositionReconcliationStore } from './services/store';
import { PositionReconcliationService } from './services/local.service';
import { FirstComponent } from './components/first/first.component';

const entryComponents = [
  TaskComponent,
  FirstComponent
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
    PositionReconcliationStore,
    PositionReconcliationService
  ],
  entryComponents,
})
export class PositionReconciliationModule { }
