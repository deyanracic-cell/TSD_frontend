import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { WaresInfoRoutes } from './wares-info.routes';

import { SharedModule } from '../shared/shared.module';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { PopoverModule } from 'ngx-popover';
import { TooltipModule } from 'ngx-tooltip';

import { WaresInfoComponent } from './components/wares-info.component';

import { WaresInfoService } from './services/wares-info.service';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild(WaresInfoRoutes),
    AngularSvgIconModule.forRoot(),
    SharedModule,

    PopoverModule,
    TooltipModule,
  ],
  declarations: [
    WaresInfoComponent
  ],
  providers: [
    WaresInfoService
  ]
})
export class WaresInfoModule { }
