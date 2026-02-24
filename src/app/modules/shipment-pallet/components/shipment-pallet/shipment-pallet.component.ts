import { Component, OnInit } from '@angular/core';
import { ShipmentPalletInterface, ShipmentPalletModel } from '../../models/shipment-pallet.models';
import { ComponentHandlers } from '../../../../helpers/handlers';
import { ShipmentPalletService } from '../../services/shipment-pallet.service';
import { RequestBlockScreenService } from '../../../shared/services/request-block-screen.service';
import { finalize } from 'rxjs/operators';

@ComponentHandlers()
@Component({
  selector: 'app-shipment-pallet',
  templateUrl: './shipment-pallet.component.html',
  styleUrls: ['./shipment-pallet.component.scss']
})
export class ShipmentPalletComponent implements OnInit {

  handleMessage: MessageHandler;
  model = new ShipmentPalletModel();

  constructor(
    private service: ShipmentPalletService,
    private rbs: RequestBlockScreenService,
  ) { }

  ngOnInit() {
  }

  onScan(value): void {
    this.handleFind({value});
  }

  handleFind(event): void {
    if (!this.model.pallet) {
      if (!/^ARK\d+$/i.test(event['value'])) {
        this.handleMessage('Не верный тип ШК');
      } else {
        this.rbs.setDownloadScreen();
        this.service.getShipmentPallet(event['value'])
          .pipe(finalize(() => this.rbs.finalScreen()))
          .subscribe(
            res => this.model.construct(<any>res),
            err => this.handleMessage(err)
          );
      }
    } else {
      if (!/^NA\d+$/i.test(event['value'])) {
        this.handleMessage('Не верный тип ШК');
      } else {
        this.rbs.setDownloadScreen();
        this.service.postShipmentPallet(this.model.pallet, [event['value']])
          .pipe(finalize(() => this.rbs.finalScreen()))
          .subscribe(
            res => this.model.pallets = (<any>res as ShipmentPalletInterface).pallets,
            err => this.handleMessage(err)
          )
      }
    }
  }

  deleteShipmentPallet(palletBarcode: string): void {
    this.rbs.setDownloadScreen();
    this.service.deleteShipmentPallet(this.model.pallet, [palletBarcode])
      .pipe(finalize(() => this.rbs.finalScreen()))
      .subscribe(
        res => this.model.pallets = (<any>res as ShipmentPalletInterface).pallets,
        err => this.handleMessage(err)
      )
  }

  clearShipmentPallet(): void {
    this.rbs.setDownloadScreen();
    this.service.deleteShipmentPallet(this.model.pallet)
      .pipe(finalize(() => this.rbs.finalScreen()))
      .subscribe(
        res => this.model.pallets = (<any>res as ShipmentPalletInterface).pallets,
        err => this.handleMessage(err)
      )
  }

  clearModel(): void {
    this.model.construct({pallet: '', pallets: []});
  }
}
