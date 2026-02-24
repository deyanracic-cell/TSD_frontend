import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PickingGoodsApiComponent } from './components/picking-goods-api/picking-goods-api.component';
import { RouterModule } from '@angular/router';
import { PickingGoodsApiRoutes } from './picking-goods-api.routes';
import { SharedModule } from '../shared/shared.module';
import { PickingGoodsApiService } from './services/picking-goods-api.service';
import { PalletComponent } from './components/pallet/pallet.component';
import { WaresComponent } from './components/wares/wares.component';
import { CompleteTaskComponent } from './components/complete-task/complete-task.component';
import { ConfirmNextPalletComponent } from './components/modal/confirm-next-pallet/confirm-next-pallet.component';
import { PauseComponent } from './components/modal/pause/pause.component';

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(PickingGoodsApiRoutes),
    SharedModule,
  ],
  declarations: [
    PickingGoodsApiComponent,
    PalletComponent,
    WaresComponent,
    CompleteTaskComponent,
    ConfirmNextPalletComponent,
    PauseComponent,
  ],
  providers: [
    PickingGoodsApiService,
  ],
})
export class PickingGoodsApiModule { }
