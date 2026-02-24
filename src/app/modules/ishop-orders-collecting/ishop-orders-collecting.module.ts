import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../shared/shared.module';
import { Routes } from './ishop-orders-collecting-routes';
import { IshopOrdersCollectingComponent } from './components/ishop-orders-collecting/ishop-orders-collecting.component';
import { CollectionRoutingComponent } from './components/collection-routing/collection-routing.component';
import { CollectionRackComponent } from './components/collection-rack/collection-rack.component';
import { RackConfirmComponent } from './components/modal/rack-confirm/rack-confirm.component';
import { GetOrderConfirmComponent } from './components/modal/get-order-confirm/get-order-confirm.component';
import { PictureViewComponent } from './components/modal/picture-view/picture-view.component';
import { CompleteCollectionConfirmComponent } from './components/modal/complete-collection-confirm/complete-collection-confirm.component';
import { CollectionMapComponent } from './components/collection-map/collection-map.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgxBarcodeModule } from 'ngx-barcode';
import { TaskZonesDialogComponent } from './components/modal/task-zones-dialog/task-zones-dialog.component';
import { ScanMarkedWareComponent } from './components/modal/scan-marked-ware/scan-marked-ware.component';
import { IShopApiService } from './services/ishop-api.service';
import { IShopStoreService } from './services/ishop-store.service';
import { NotificationComponent } from '../shared/components/notification/notification.component';
import { AnalogListComponent } from './components/analog-list/analog-list.component';
import { CancelOrderConfirmDialogComponent } from './components/modal/cancel-order-confirm-dialog/cancel-order-confirm-dialog.component';

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(Routes),
    SharedModule,
    FormsModule,
    ReactiveFormsModule,
    NgxBarcodeModule
  ],
  declarations: [
    IshopOrdersCollectingComponent,
    CollectionRoutingComponent,
    CollectionRackComponent,
    RackConfirmComponent,
    GetOrderConfirmComponent,
    PictureViewComponent,
    CompleteCollectionConfirmComponent,
    CollectionMapComponent,
    TaskZonesDialogComponent,
    ScanMarkedWareComponent,
    AnalogListComponent,
    CancelOrderConfirmDialogComponent,
  ],
  providers: [
    IShopApiService,
    IShopStoreService
  ],
  entryComponents: [
    RackConfirmComponent,
    GetOrderConfirmComponent,
    PictureViewComponent,
    CompleteCollectionConfirmComponent,
    TaskZonesDialogComponent,
    ScanMarkedWareComponent,
    AnalogListComponent,
    CancelOrderConfirmDialogComponent
  ]
})
export class IshopOrdersCollectingModule { }
