import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { PalletInventoryRoutes } from './pallet-inventory.routes';

import { SharedModule } from '../shared/shared.module';

import { PalletInventoryComponent } from './components/pallet-inventory.component';
import { PalletInventoryBeginComponent } from './components/pallet-inventory-begin/pallet-inventory-begin.component';
import { PalletInventoryScannerComponent } from './components/pallet-inventory-scanner/pallet-inventory-scanner.component';
import { PalletInventoryCheckComponent } from './components/pallet-inventory-check/pallet-inventory-check.component';

// import { SwitcherPipe } from '../shared/pipes/switcher.pipe';

import { PalletInventoryService } from './services/pallet-inventory.service';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild(PalletInventoryRoutes),
    SharedModule
  ],
  declarations: [
    PalletInventoryComponent,
    PalletInventoryBeginComponent,
    PalletInventoryScannerComponent,
    PalletInventoryCheckComponent,

    // SwitcherPipe
  ],
  providers: [
    PalletInventoryService
  ]
})
export class PalletInventoryModule { }
