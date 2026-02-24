import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WarehouseRequirementsListComponent} from './components/warehouse-requirements-list/warehouse-requirements-list.component';
import { MovingWarehouseWorkshopRoutingModule} from './moving-warehouse-workshop.routing';
import { MovingWarehouseWorkshopComponent } from './moving-warehouse-workshop.component';
import { WorkshopsComponent } from './components/workshops/workshops.component';
import { SharedModule } from '../shared/shared.module';
import { MovementsWaresComponent } from './components/movements-wares/movements-wares.component';
import { FinishMoveFromWarehouseComponent } from './components/finish-move-from-warehouse/finish-move-from-warehouse.component';
import { CompleteModalComponent } from './components/common/complete-modal/confirm-modal.component';

@NgModule({
  declarations: [
    WarehouseRequirementsListComponent,
    MovingWarehouseWorkshopComponent,
    WorkshopsComponent,
    CompleteModalComponent,
    MovementsWaresComponent,
    FinishMoveFromWarehouseComponent,
  ],
  imports: [
    CommonModule,
    SharedModule,
    MovingWarehouseWorkshopRoutingModule,
  ],
  entryComponents: [
    CompleteModalComponent,
  ]
})
export class MovingWarehouseWorkshopModule { }
