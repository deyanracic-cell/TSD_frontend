import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router'

import { SharedModule } from '../shared/shared.module'

import { ComplicatedInventoryComponent } from './components/complicated-inventory/complicated-inventory.component';
import { routing } from './complicated-inventory.routes';
import { StartComponent } from './components/start/start.component';
import { LoadTasksComponent } from './components/load-tasks/load-tasks.component';
import { ScannerComponent } from './components/scanner/scanner.component'

import { ComplicatedInventoryService } from './services/complicated-inventory.service';
import { SiteAndPalletComponent } from './components/site-and-pallet/site-and-pallet.component';
import { ListComponent } from './components/list/list.component';
import { ControlScannerComponent } from './components/control-scanner/control-scanner.component'
import { WeightModalComponent } from './components/scanner/inventory-of-marked-goods/weight-modal/weight-modal.component';
import { ScannerInventoryOfMarkedGoodsComponent } from './components/scanner/inventory-of-marked-goods/inventory-of-marked-goods.component';

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(routing),
    SharedModule
  ],
  declarations: [
    ComplicatedInventoryComponent,
    StartComponent,
    LoadTasksComponent,
    ScannerComponent,
    ScannerInventoryOfMarkedGoodsComponent,
    SiteAndPalletComponent,
    ListComponent,
    ControlScannerComponent, WeightModalComponent
  ],
  providers: [
    ComplicatedInventoryService
  ],
  entryComponents: [
    WeightModalComponent
  ]
})
export class ComplicatedInventoryModule { }
