import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { GateManRoutes } from './gate-man.routes';

import { SharedModule } from '../shared/shared.module';

import { GateManComponent } from './components/gate-man.component';
import { GateManViewComponent } from './components/gate-man-view/gate-man-view.component';
import { GateManInfoComponent } from './components/modal/gate-man-info/gate-man-info.component';
import { GateManActive1Component } from './components/gate-man-active-1/gate-man-active-1.component';
import { GateManActive2Component } from './components/gate-man-active-2/gate-man-active-2.component';

import { CuttingTimeStringPipe } from './pipes/cutting-time-string.pipe';

import { GateManService } from './services/gate-man.service';
import { GateQueueService } from '../shared/services/gate-queue.service';
// import { HighlightPipe } from './pipes/highlight.pipe';
import { Ng2FilterPipeModule } from 'ng2-filter-pipe';
// import { Ng2FilterPipeModule } from 'ng2-filter-pipe';
import { HighlightPipe } from '../shared/pipes/highlight.pipe';




@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild(GateManRoutes),
   // Ng2FilterPipeModule,
    SharedModule
  ],
  declarations: [
    GateManComponent,
    GateManViewComponent,
    GateManInfoComponent,
    GateManActive1Component,
    GateManActive2Component,

    CuttingTimeStringPipe,
  ],
  providers: [
    GateManService,
    GateQueueService,
    GateManViewComponent,
  ]
})
export class GateManModule { }
