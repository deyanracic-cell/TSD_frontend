import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { ReplenishmentComponent } from './components/replenishment/replenishment.component';
import { ReplenishmentTasksComponent } from './components/replenishment-tasks/replenishment-tasks.component';
import { ReplenishmentPalletComponent } from './components/replenishment-pallet/replenishment-pallet.component';
import { ReplenishmentPalletOldComponent } from './components/replenishment-pallet-old/replenishment-pallet-old.component';
import { ReplenishmentToRackComponent } from './components/replenishment-pallet/replenishment-to-rack/replenishment-to-rack.component';
import { ReplenishmentToCartComponent } from './components/replenishment-pallet/replenishment-to-cart/replenishment-to-cart.component';
import {
  ReplenishmentFromCartComponent
} from './components/replenishment-pallet/replenishment-from-cart/replenishment-from-cart.component';
import { ReplenishmentDirectionComponent } from './components/replenishment-direction/replenishment-direction.component';
import { ReplenishmentTaskGuard } from './guards/replenishment-task.guard';

const routes: Routes = [
  {
    path: '',
    component: ReplenishmentComponent,
    children: [
      {
        path: '',
        redirectTo: 'direction',
        pathMatch: 'full',
      },
      {
        path: 'tasks',
        component: ReplenishmentTasksComponent,
        canActivate: [ReplenishmentTaskGuard]
      },
      {
        path: 'direction',
        component: ReplenishmentDirectionComponent,
      },
      {
        path: 'pallet',
        component: ReplenishmentPalletComponent,
        children: [
          {
            path: '',
            redirectTo: 'to-rack',
            pathMatch: 'full',
          },
          {
            path: 'to-rack',
            component: ReplenishmentToRackComponent
          },
          {
            path: 'to-cart',
            component: ReplenishmentToCartComponent
          },
          {
            path: 'from-cart',
            component: ReplenishmentFromCartComponent
          }
        ]
      },
      {
        path: 'pallet-old',
        component: ReplenishmentPalletOldComponent,
      },
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ReplenishmentRoutingModule { }
