import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { IshopOrdersPreparingComponent } from './components/ishop-orders-preparing/ishop-orders-preparing.component';

const routes: Routes = [{
  component: IshopOrdersPreparingComponent,
  path: "",
  children: [],
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class IshopOrdersPreparingRoutingModule { }
