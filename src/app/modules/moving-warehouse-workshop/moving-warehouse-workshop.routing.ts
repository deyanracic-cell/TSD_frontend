import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FinishMoveFromWarehouseComponent } from './components/finish-move-from-warehouse/finish-move-from-warehouse.component';
import { MovementsWaresComponent } from './components/movements-wares/movements-wares.component';
import { WarehouseRequirementsListComponent } from './components/warehouse-requirements-list/warehouse-requirements-list.component';
import { WorkshopsComponent } from './components/workshops/workshops.component';
import { MovingWarehouseWorkshopComponent } from './moving-warehouse-workshop.component';

const routes: Routes = [
  {
    component: MovingWarehouseWorkshopComponent,
    path: '',
    children: [
      {
        path: 'warehouse-requirements-list',
        component: WarehouseRequirementsListComponent
      },
      {
        path: 'workshops',
        component: WorkshopsComponent
      },
      {
        path: 'movements-wares',
        component: MovementsWaresComponent
      },
      {
        path: 'finish-move-from-warehouse',
        component: FinishMoveFromWarehouseComponent
      },
      {
        path: '',
        redirectTo: 'warehouse-requirements-list',
        pathMatch: 'full'
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [ RouterModule ]
})
export class MovingWarehouseWorkshopRoutingModule { }
