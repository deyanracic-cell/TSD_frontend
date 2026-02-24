import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ShipmentPalletRoutingModule } from './shipment-pallet-routing.module';
import { ShipmentPalletComponent } from './components/shipment-pallet/shipment-pallet.component';
import { ShipmentPalletService } from './services/shipment-pallet.service';
import { SharedModule } from '../shared/shared.module';

@NgModule({
  imports: [
    CommonModule,
    ShipmentPalletRoutingModule,
    SharedModule,
  ],
  declarations: [ShipmentPalletComponent],
  providers: [ShipmentPalletService],
})
export class ShipmentPalletModule { }
