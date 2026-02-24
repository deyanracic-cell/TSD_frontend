import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { SharedModule } from '../shared/shared.module';

import { InventoryRoutes } from './inventory.routes';

import { InventoryComponent } from './components/inventory.component';
import { InventoryListComponent } from './components/list/list.component';
import { InventoryScannerComponent } from './components/scanner/scanner.component';
import { InventorySiteComponent } from './components/site/site.component';
import { InventoryStartComponent } from './components/start/start.component';

import { CalculatorForInventory } from './components/modal/calculator/calculator.component';
import { CalculatorWeightForInventory } from './components/modal/calculator-weight/calculator-weight.component';

import { InventoryLocalService } from './services/inventory.service';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    SharedModule,
    RouterModule.forChild(InventoryRoutes)
  ],
  declarations: [
    InventoryComponent,
    InventoryListComponent,
    InventoryScannerComponent,
    InventorySiteComponent,
    InventoryStartComponent,

    CalculatorForInventory,
    CalculatorWeightForInventory
  ],
  providers: [
    InventoryLocalService
  ]
})
export class InventoryModule { }
