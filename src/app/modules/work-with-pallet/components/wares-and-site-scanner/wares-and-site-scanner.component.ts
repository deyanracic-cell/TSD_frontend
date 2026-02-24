import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

import { WorkWithPalletService } from '../../services/work-with-pallet.service';
import { NewBarcodeTypes } from '../../../../models/barcode-types.model';
import { PalletService } from '../../../shared/services/pallet.service';

enum Directions {
  pall,
  site
}

@Component({
  templateUrl: 'wares-and-site-scanner.component.html'
})
export class WorkWithPalletWaresScanComponent implements OnInit {

  errorMsg = '';
  successMsg = '';
  _msg: string;

  _wares: any;
  _quantity: number;

  /**
   * Задает направление для ветки "паллет или местоположение"
   */
  private direction: Directions;

  public ngOnInit(): void {
    this.errorMsg = '';
    this._msg = 'Отсканируйте ШК паллеты или места продажи';
    this._quantity = this.palletService.quantity;
    this._wares = this.palletService.wares;
  }

  constructor(
    private localService: WorkWithPalletService,
    private router: Router,
    private route: ActivatedRoute,
    private palletService: PalletService
  ) {}

  changeOn(event: any): void {
    this.errorMsg = '';
    this.localService.successMsg = '';

    this.localService
        .getBarcodeInfo(event.value)
        .subscribe(
          (res: any) => this.handleAnswerFromServer(res),
          (err: any) => this.errorMsg = err
        );
  }

  onScan(value) {
    this.changeOn({value})
  }

  private sendWares(): void {
    if (this.direction === Directions.site) {
      this.moveWaresFromPalletToSite(this.palletService.site.barcode, this.palletService.quantity);
    } else if (this.direction === Directions.pall) {
      this.moveWaresFromPalletToPallet(this.palletService.goalPallet.barcode, this.palletService.quantity);
    }
  }

  private handleAnswerFromServer(res: any): void {
    if (res.error === false) {
      if (res.barcodetype === NewBarcodeTypes.site) {
        this.direction = Directions.site;
        this.palletService.site = res;
        this.sendWares();
      } else if (res.barcodetype === NewBarcodeTypes.pallet) {
        this.palletService.goalPallet = res.data;
        this.direction = Directions.pall;
        this.sendWares();
      } else {
        this.errorMsg = 'Отсканирован неверный тип штрихкода';
      }
    } else if (/^PFREE\d{1,10}$/.test(res.barcode)) {
      this.createNewPallet(res.barcode);
    } else {
      this.errorMsg = res.mes;
    }
  }

  private createNewPallet(barcode: string): void {
    this.palletService
        .moveFromOutsideToPallet(
          barcode,
          '',
          [],
          true)
        .subscribe(
          (res: any) => {
            if (res.error === false) {
              this.successMsg = res.mes;
              this.palletService.goalPallet = res;
              this.direction = Directions.pall;
              this.sendWares();
            } else {
              this.errorMsg = res.mes;
            }
          },
          (err: any) => this.errorMsg = err
        );
  }

  private moveWaresFromPalletToSite(site: string, quantity: number): void {
    const wares: any = this.palletService.wares;
    const waresSet: any = this.palletService.pallet.additionalInfoPallet.waresSet;
    const temp: any = this.palletService.getBestBeforeDate(wares, waresSet);
    let bestBeforeDate: string;

    if (temp.error === false) {
      bestBeforeDate = temp.bestBeforeDate;
    } else {
      bestBeforeDate = '';
    }

    const barcode: any = this.palletService.pallet.barcode;

    this.palletService
        .fromPalletToSideSale(
          site,
          barcode,
          wares,
          quantity,
          bestBeforeDate )
        .subscribe(
          (res: any) => {
            if (res.error === false) {
              this.ngOnInit();
              this.successMsg = res.mes;
              this.localService.successMsg = res.mes;
              this.router.navigate(['../'], {relativeTo: this.route.parent});
            } else {
              this.ngOnInit();
              this.errorMsg = res.mes;
            }
          },
          (err: any) => this.errorMsg = err
        );
  }

  private moveWaresFromPalletToPallet(palletGoal: string, quantity: number): void {
    const wares: any = this.palletService.wares;
    const barcode: any = this.palletService.pallet.barcode;

    this.palletService
      .fromPalletToPallet(
        wares,
        barcode,
        palletGoal,
        quantity )
      .subscribe(
        (res: any) => {
          if (res[0].error === false) {
            this.ngOnInit();
            this.successMsg = 'Позиция удачно перемещена';
            this.palletService.success = this.successMsg;
            this.router.navigate(['../'], {relativeTo: this.route.parent});
          } else {
            this.ngOnInit();
            this.errorMsg = res[0].mes;
          }
        },
        (err: any) => this.errorMsg = err
      );
  }

}
