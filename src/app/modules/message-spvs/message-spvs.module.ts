import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router'

import { SharedModule } from '../shared/shared.module'

import { MessageSpvsComponent } from './message-spvs/message-spvs.component';
import { BeginComponent } from './begin/begin.component';
import { ScanComponent } from './scan/scan.component';

import { routing } from './message-spvs.routing';
import { LoadComponent } from './load/load.component'

@NgModule({
  imports: [
    CommonModule,
    SharedModule,
    RouterModule.forChild(routing)
  ],
  declarations: [MessageSpvsComponent, BeginComponent, ScanComponent, LoadComponent]
})
export class MessageSpvsModule { }
