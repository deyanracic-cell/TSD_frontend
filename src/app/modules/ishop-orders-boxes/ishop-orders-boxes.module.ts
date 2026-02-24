import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IshopOrdersBoxesRoutingModule } from './ishop-orders-boxes-routing.module';
import { IshopOrdersBoxesComponent } from './components/ishop-orders-boxes/ishop-orders-boxes.component';
import { SharedModule } from '../shared/shared.module';
import { IshopOrdersBoxesService } from './services/ishop-orders-boxes.service';
import { NgxBarcodeModule } from 'ngx-barcode';
import { QRCodeModule } from 'angular2-qrcode';

@NgModule({
  imports: [
    CommonModule,
    SharedModule,
    FormsModule,
    ReactiveFormsModule,
    IshopOrdersBoxesRoutingModule,
    NgxBarcodeModule,
    QRCodeModule
  ],
  declarations: [IshopOrdersBoxesComponent],
  providers: [IshopOrdersBoxesService],
})
export class IshopOrdersBoxesModule { }
