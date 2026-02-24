import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

import { SharedModule } from '../shared/shared.module';

import { PickingGoodsRoutes } from './picking-goods.routes';

import { PickingGoodsComponent } from './components/picking-goods.component';
import { PickingGoodsPalletComponent } from './components/pallet/pallet.component';
import { PickingGoodsCreateRouteComponent } from './components/create-route/create-route.component';
import { PickingGoodsQRComponent } from './components/qr/qr.component';
import { PickingGoodsPickingComponent } from './components/picking/picking.component';
import { PickingGoodsMapComponent } from './components/map/map.component';
import { PickingProblemModalComponent } from './components/modal/picking-problems.component';
import { PickingGoodsCompleteTaskComponent } from './components/complete-task/complete-task.component';
import { PickingGoodsPickingListComponent } from './components/picking-list/picking-list.component';
import { NotEnoughComponent } from './components/modal/not-enough/not-enough.component';

import { PickingService } from './services/picking.service';

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(PickingGoodsRoutes),
    SharedModule
  ],
  declarations: [
    PickingGoodsComponent,
    PickingGoodsPalletComponent,
    PickingGoodsCreateRouteComponent,
    PickingGoodsQRComponent,
    PickingGoodsPickingComponent,
    PickingGoodsMapComponent,
    PickingProblemModalComponent,
    PickingGoodsCompleteTaskComponent,
    PickingGoodsPickingListComponent,
    NotEnoughComponent
  ],
  providers: [
    PickingService
  ]
})
export class PickingGoodsModule { }
