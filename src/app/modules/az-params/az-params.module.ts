import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { AzParamsRoutes } from './az-params.routes';

import { SharedModule } from '../shared/shared.module';

import { AzParamsComponent } from './components/az-params.component';
import { FaceModalComponent } from './components/modal/face/face';
import { DepthModalComponent } from './components/modal/depth/depth';
import { CapacityModalComponent } from './components/modal/capacity/capacity';

import { AzParamsService } from './services/az-params.service';
import { PlanogramParametersService } from './services/planogram-parameters.service';
import { BasicSortPipe } from './pipes/basicSort.pipe';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild(AzParamsRoutes),
    SharedModule
  ],
  declarations: [
    AzParamsComponent,
    FaceModalComponent,
    DepthModalComponent,
    CapacityModalComponent,
    BasicSortPipe
  ],
  providers: [
    AzParamsService,
    PlanogramParametersService,
    BasicSortPipe
  ]
})
export class AzParamsModule { }
