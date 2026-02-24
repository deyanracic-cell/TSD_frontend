import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { IshopOrdersPreparingRoutingModule } from './ishop-orders-preparing-routing.module';
import { IshopOrdersPreparingComponent } from './components/ishop-orders-preparing/ishop-orders-preparing.component';
import { SharedModule } from '../shared/shared.module';
import { IshopOrdersPreparingService } from './services/ishop-orders-preparing.service';

@NgModule({
  declarations: [IshopOrdersPreparingComponent],
  imports: [
    CommonModule,
    IshopOrdersPreparingRoutingModule,
    SharedModule
  ],
  providers: [
    IshopOrdersPreparingService,
  ],
})
export class IshopOrdersPreparingModule { }
