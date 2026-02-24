import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ReplenishmentRoutingModule } from './replenishment-routing.module';
import { ReplenishmentComponent } from './components/replenishment/replenishment.component';
import { ReplenishmentService } from './services/replenishment.service';
import { SharedModule } from '../shared/shared.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ReplenishmentTasksComponent } from './components/replenishment-tasks/replenishment-tasks.component';
import { ReplenishmentPalletComponent } from './components/replenishment-pallet/replenishment-pallet.component';
import {
  ReplenishmentPalletConfirmComponent
} from './components/modals/replenishment-pallet-confirm/replenishment-pallet-confirm.component';
import { ReplenishmentPalletFinalComponent } from './components/modals/replenishment-pallet-final/replenishment-pallet-final.component';
import { ReplenishmentOldestPalletComponent } from './components/modals/replenishment-oldest-pallet/replenishment-oldest-pallet.component';
import { ReplenishmentPalletOldComponent } from './components/replenishment-pallet-old/replenishment-pallet-old.component';
import { ReplenishmentWareConfirmComponent } from './components/modals/replenishment-ware-confirm/replenishment-ware-confirm.component';
import { ReplenishmentWareActionsComponent } from './components/modals/replenishment-ware-actions/replenishment-ware-actions.component';
import { ReplenishmentToRackComponent } from './components/replenishment-pallet/replenishment-to-rack/replenishment-to-rack.component';
import { ReplenishmentToCartComponent } from './components/replenishment-pallet/replenishment-to-cart/replenishment-to-cart.component';
import {
  ReplenishmentFromCartComponent
} from './components/replenishment-pallet/replenishment-from-cart/replenishment-from-cart.component';
import { ReplenishmentPalletService } from './services/replenishment-pallet.service';
import { ReplenishmentTableComponent } from './components/replenishment-pallet/replenishment-table/replenishment-table.component';
import { ReplenishmentItemComponent } from './components/replenishment-pallet/replenishment-item/replenishment-item.component';
import { ReplenishmentTaskStore } from "./stores/replenishment-task.store";
import { ReplenishmentReplenishAllComponent } from './components/modals/replenishment-replenish-all/replenishment-replenish-all.component';
import { ReplenishmentDirectionComponent } from './components/replenishment-direction/replenishment-direction.component';
import { ReplenishmentTaskGuard } from './guards/replenishment-task.guard';

@NgModule({
  imports: [
    CommonModule,
    ReplenishmentRoutingModule,
    SharedModule,
    FormsModule,
    ReactiveFormsModule,
  ],
  declarations: [
    ReplenishmentComponent,
    ReplenishmentTasksComponent,
    ReplenishmentPalletComponent,
    ReplenishmentPalletConfirmComponent,
    ReplenishmentPalletFinalComponent,
    ReplenishmentOldestPalletComponent,
    ReplenishmentPalletOldComponent,
    ReplenishmentWareConfirmComponent,
    ReplenishmentWareActionsComponent,
    ReplenishmentToRackComponent,
    ReplenishmentToCartComponent,
    ReplenishmentFromCartComponent,
    ReplenishmentTableComponent,
    ReplenishmentItemComponent,
    ReplenishmentReplenishAllComponent,
    ReplenishmentDirectionComponent,
  ],
  providers: [
    ReplenishmentService,
    ReplenishmentPalletService,
    ReplenishmentTaskStore,
    ReplenishmentTaskGuard,
  ],
  entryComponents: [
    ReplenishmentPalletConfirmComponent,
    ReplenishmentPalletFinalComponent,
    ReplenishmentOldestPalletComponent,
    ReplenishmentWareConfirmComponent,
    ReplenishmentWareActionsComponent,
    ReplenishmentReplenishAllComponent,
  ]
})
export class ReplenishmentModule { }
