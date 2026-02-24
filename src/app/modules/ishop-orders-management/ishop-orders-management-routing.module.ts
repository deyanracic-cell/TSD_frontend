import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { IshopOrdersManagementComponent } from './components/ishop-orders-management/ishop-orders-management.component';

const routes: Routes = [{
  path: '',
  component: IshopOrdersManagementComponent,
  children: [],
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class IshopOrdersManagementRoutingModule { }
