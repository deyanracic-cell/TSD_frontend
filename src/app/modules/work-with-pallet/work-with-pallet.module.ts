import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { WorkWithPalletRoutes } from './work-with-pallet.routes';

import { SharedModule } from '../shared/shared.module';
import { CustomMaterialModule } from '../custom-material/custom-material.module';

import { WorkWithPalletComponent } from './components/work-with-pallet.component';
import { WorkWithPalletScanComponent } from './components/scanner/scanner.component';
import { WorkWithPalletWaresScanComponent } from './components/wares-and-site-scanner/wares-and-site-scanner.component';
import { WorkWithPalletPalletToPalletComponent } from './components/pallet-to-pallet/pallet-to-pallet.component';
import { WorkWithPalletPalletToSiteComponent } from './components/pallet-to-site/pallet-to-site.component';
import { WorkWithPalletPalletScanComponent } from './components/pallet-scan/pallet-scan.component';

import { UnitsPipe } from './components/wares-and-site-scanner/units.pipe';

import { WorkWithPalletService } from './services/work-with-pallet.service';
import { WorkWithPalletMixComponent } from './components/work-with-pallet-mix/work-with-pallet-mix.component';
import { WorkWithPalletContainerComponent } from './components/work-with-pallet-container/work-with-pallet-container.component';
import { WorkWithPalletTasksComponent } from './components/work-with-pallet-tasks/work-with-pallet-tasks.component';
import { WorkWithPalletMixStore } from './services/work-with-pallet-mix.store';
import { WorkWithPalletMixPrintComponent } from './components/work-with-pallet-mix-print/work-with-pallet-mix-print.component';
import { WorkWithPalletMixContainerComponent } from './components/work-with-pallet-mix-container/work-with-pallet-mix-container.component';
import { WorkWithPalletMixSplitComponent } from './components/work-with-pallet-mix-split/work-with-pallet-mix-split.component';
import { PfreePipe } from './pipes/pfree.pipe';
import { DirectionPipe } from './pipes/direction.pipe';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild(WorkWithPalletRoutes),

    SharedModule,
    CustomMaterialModule,
    ReactiveFormsModule
  ],
  declarations: [
    WorkWithPalletComponent,
    WorkWithPalletScanComponent,
    WorkWithPalletWaresScanComponent,
    WorkWithPalletPalletToPalletComponent,
    WorkWithPalletPalletToSiteComponent,
    WorkWithPalletPalletScanComponent,
    UnitsPipe,
    WorkWithPalletMixComponent,
    WorkWithPalletContainerComponent,
    WorkWithPalletTasksComponent,
    WorkWithPalletMixPrintComponent,
    WorkWithPalletMixContainerComponent,
    WorkWithPalletMixSplitComponent,
    PfreePipe,
    DirectionPipe,
  ],
  providers: [
    WorkWithPalletService,
    WorkWithPalletMixStore,
  ]
})
export class WorkWithPalletModule { }
