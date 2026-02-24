import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { GateQueueRoutes } from './gate-queue.routes';

import { SharedModule } from '../shared/shared.module';

import { GateQueueComponent } from './components/gate-queue.component';
import { GateQueueListComponent } from './components/gate-queue-list/gate-queue-list.component';
import { GateQueueModalComponent } from './components/gate-queue-modal/gate-queue-modal.component';

import { GateQueueStatusPipe } from './pipes/gate-queue-status.pipe';
import { GatesStatusPipe } from './pipes/gates-status.pipe';

import { GateQueueService } from '../shared/services/gate-queue.service';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild(GateQueueRoutes),
    SharedModule
  ],
  declarations: [
    GateQueueComponent,
    GateQueueListComponent,
    GateQueueModalComponent,

    GateQueueStatusPipe,
    GatesStatusPipe
  ],
  providers: [
    GateQueueService
  ]
})
export class GateQueueModule { }
