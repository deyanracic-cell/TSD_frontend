import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { WaresInfoRoutes } from './wares-info.routes';
import { SharedModule } from '../shared/shared.module';
import { WaresInfoComponent } from './wares-info/wares-info.component';
import { WaresInfoService } from './servises/wares-info.service';

import { DateFormatPipe } from './pipes/dateformat.pipe'
import { StrFormatPipe } from './pipes/strformat.pipes'

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild(WaresInfoRoutes),
    SharedModule
  ],
  declarations: [
    WaresInfoComponent,
    DateFormatPipe,
    StrFormatPipe
  ],
  schemas: [
    CUSTOM_ELEMENTS_SCHEMA
  ],
  providers: [
    WaresInfoService
  ]
})

export class WaresInfoModule {}
