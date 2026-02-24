import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { SharedModule } from '../shared/shared.module';

import { PriceControlRoutes } from './price-control.routes';

import { PriceControlComponent } from './components/price-control.component';
import { PriceControlListComponent } from './components/list/list.component';
import { PriceControlPriceListComponent } from './components/price-list/price-list.component';
import { PriceControlScannerComponent } from './components/scanner/scanner.component';
import { PriceControlSiteComponent } from './components/site/site.component';
import { PriceControlStartComponent } from './components/start/start.component';
import { PriceControlSelectPriceComponent } from './components/modal/select-price/select-price.component'

import { PriceControlLocalService } from './services/price-control.service';
import { PriceControlPrinterSelectorComponent } from "./components/printer-selector/printer-selector.component";

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    SharedModule,
    RouterModule.forChild(PriceControlRoutes)
  ],
  declarations: [
    PriceControlComponent,
    PriceControlListComponent,
    PriceControlPriceListComponent,
    PriceControlScannerComponent,
    PriceControlSiteComponent,
    PriceControlStartComponent,
    PriceControlSelectPriceComponent,
    PriceControlPrinterSelectorComponent,
  ],
  providers: [
    PriceControlLocalService
  ]
})
export class PriceControlModule { }
