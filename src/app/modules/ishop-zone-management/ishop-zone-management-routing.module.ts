import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { IshopZoneManagementComponent } from './components/ishop-zone-management/ishop-zone-management.component';
import { IshopZoneManagementRacksComponent } from './components/ishop-zone-management-racks/ishop-zone-management-racks.component';
import { IshopZoneManagementGuard } from './guards/ishop-zone-management.guard';

const routes: Routes = [{
  path: '',
  component: IshopZoneManagementComponent,
  canActivate: [IshopZoneManagementGuard],
  children: [
    {
      path: '',
      component: IshopZoneManagementRacksComponent,
    }
  ]
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class IshopZoneManagementRoutingModule { }
