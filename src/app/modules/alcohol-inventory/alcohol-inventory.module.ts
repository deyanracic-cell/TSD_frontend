import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { AlcoholInventoryRoutes } from './alcohol-inventory.routes';

import { SharedModule } from '../shared/shared.module';

import { AlcoholInventoryComponent } from './components/alcohol-inventory.component';
import { AlcoholInventoryListComponent } from './components/list/list.component';
import { AlcoholInventoryStartComponent } from './components/start/start.component';
import { AlcoholInventoryScannerComponent } from './components/scanner/scanner.component';

import { DeleteAllMarksOnWaresComponent } from './components/list/modal/delete-all-marks-on-wares/delete-all-marks-on-wares.component';
import { CompliteTaskModalComponent } from './components/list/modal/complete-task/complete-task.component';
import { ErrorBottleComponent } from './components/scanner/modal/error-bottle/error-bottle.component';

import { AlcoholInventoryLocalService } from './services/local.service';
import { NewAlcoholInventoryService } from './services/alcohol-inventory.service';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild(AlcoholInventoryRoutes),

    SharedModule
  ],
  declarations: [
    AlcoholInventoryComponent,
    AlcoholInventoryListComponent,
    AlcoholInventoryStartComponent,
    AlcoholInventoryScannerComponent,

    DeleteAllMarksOnWaresComponent,
    CompliteTaskModalComponent,
    ErrorBottleComponent
  ],
  providers: [
    AlcoholInventoryLocalService,
    NewAlcoholInventoryService
  ]
})
export class AlcoholInventoryModule { }
