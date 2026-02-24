import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { ShipmentPalletComponent } from './components/shipment-pallet/shipment-pallet.component';

const routes: Routes = [
  {
    path: '',
    component: ShipmentPalletComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ShipmentPalletRoutingModule { }
