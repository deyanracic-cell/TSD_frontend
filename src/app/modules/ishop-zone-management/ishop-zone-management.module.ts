import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { IshopZoneManagementRoutingModule } from './ishop-zone-management-routing.module';
import { IshopZoneManagementComponent } from './components/ishop-zone-management/ishop-zone-management.component';
import { IshopZoneManagementService } from './services/ishop-zone-management.service';
import { IshopZoneManagementRacksComponent } from './components/ishop-zone-management-racks/ishop-zone-management-racks.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedModule } from '../shared/shared.module';
import { IshopZoneManagementStore } from './store/ishop-zone-management.store';
import { IshopZoneElementFormModule } from '../shared/modules/ishop-zone-element-form/ishop-zone-element-form.module';
import { IshopZoneManagementGuard } from './guards/ishop-zone-management.guard';

@NgModule({
  imports: [
    CommonModule,
    IshopZoneManagementRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModule,
    IshopZoneElementFormModule,
  ],
  declarations: [IshopZoneManagementComponent, IshopZoneManagementRacksComponent],
  providers: [
    IshopZoneManagementService,
    IshopZoneManagementStore,
    IshopZoneManagementGuard,
  ],
})
export class IshopZoneManagementModule { }
