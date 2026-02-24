import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../shared/shared.module';
import { SimpleInventoryRoutes } from './simple-inventory.routes';
import { SimpleInventoryComponent } from './simple-inventory.component';
import { SimpleInventoryApiServices } from './services/simple-inventory-api.service';
import { SimpleInventoryMenuComponent } from './components/simple-inventory-menu/simple-inventory-menu.component';
import { SimpleInventorySegmentComponent } from './components/simple-inventory-segment/simple-inventory-segment.component';
import { SimpleInventoryBaseComponent } from './components/simple-inventory-base/simple-inventory-base.component';
import {SimpleInventoryStatusService} from "./services/simple-inventory-status-service.service";
import {SimpleInventorySegmentService} from "./services/simple-inventory-segment.service";

@NgModule(
  {
    imports: [
      CommonModule,
      SharedModule,
      RouterModule.forChild(SimpleInventoryRoutes),
    ],
    declarations: [
      SimpleInventoryComponent,
      SimpleInventoryMenuComponent,
      SimpleInventorySegmentComponent,
      SimpleInventoryBaseComponent,
    ],
    providers: [
      SimpleInventoryApiServices,
      SimpleInventoryBaseComponent,
      SimpleInventoryStatusService,
      SimpleInventoryMenuComponent,
      SimpleInventorySegmentService,
    ]
  })
export class SimpleInventoryModule {}
