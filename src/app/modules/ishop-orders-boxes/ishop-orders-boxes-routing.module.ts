import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { IshopOrdersBoxesComponent } from './components/ishop-orders-boxes/ishop-orders-boxes.component';

const routes: Routes = [
  {
    path: '',
    component: IshopOrdersBoxesComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class IshopOrdersBoxesRoutingModule { }
