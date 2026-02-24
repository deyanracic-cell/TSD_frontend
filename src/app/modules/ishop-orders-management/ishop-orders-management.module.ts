import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { IshopOrdersManagementRoutingModule } from './ishop-orders-management-routing.module';
import { IshopOrdersManagementComponent } from './components/ishop-orders-management/ishop-orders-management.component';
import { IshopOrdersManagementService } from './services/ishop-orders-management.service';
import { IshopOrdersManagementStatusPipe } from './pipes/ishop-orders-management-status.pipe';
import { SharedModule } from '../shared/shared.module';
import { FormsModule } from '@angular/forms';

@NgModule({
  declarations: [IshopOrdersManagementComponent, IshopOrdersManagementStatusPipe],
  imports: [
    CommonModule,
    IshopOrdersManagementRoutingModule,
    SharedModule,
    FormsModule
  ],
  providers: [
    IshopOrdersManagementService,
  ],
})
export class IshopOrdersManagementModule { }
