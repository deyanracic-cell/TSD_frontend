import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { LaborerRoutes } from './laborer.routes';

import { SharedModule } from '../shared/shared.module';
import { CustomMaterialModule } from '../custom-material/custom-material.module';

import { LaborerComponent } from './components/laborer.component';
import { LaborerStartComponent } from './components/start/start.component';
import { LaborerSiteComponent } from './components/site/site.component';
import { LaborerScannerComponent } from './components/scanner/scanner.component';
import { LaborerListComponent } from './components/list/list.component';

import { LaborerService } from './services/laborer.service';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild(LaborerRoutes),

    SharedModule,
    CustomMaterialModule
  ],
  declarations: [
    LaborerComponent,
    LaborerStartComponent,
    LaborerSiteComponent,
    LaborerScannerComponent,
    LaborerListComponent
  ],
  providers: [
    LaborerService
  ]
})
export class LaborerModule { }
