import { Component, OnInit, HostListener, ViewChild } from '@angular/core';

import { BuyerInfoService } from '../../../shared/services/buyer-info.service';
import { TimerService } from '../../services/timer.service';
import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';
import { round } from 'd3';
import { SystemMessageService } from '../../../shared/services/system-message.service';

declare function require(string): string;

@Component({
    selector: 'app-buyer-info',
    templateUrl: './buyer-info.component.html',
    styleUrls: ['./buyer-info.component.css'],
    providers: [
        TimerService
    ]
})
export class BuyerInfoComponent implements OnInit {

    @ViewChild(RequestBlockScreenComponent)
    rbs: RequestBlockScreenComponent;
    private _timerrr: any;
    private _waittime: number;
    private t: any;
    _showInput: boolean;
    public _isDesktop: boolean;
    // private observable: any;
    private _barcode: string;
    myTimeOut: any;
    timeoutBarCodeId: any;
    standbyMode: boolean;
    barcodeInfo: any;
    barcode: any;
    timeoutSeconds: any;
    is_weight: boolean;
    res_time: any;

    IMAGE_URL: any;

    @HostListener('document:photoBarcodeEvent', ['$event'])
    onPhotoBarcode(event: any) {
      this._barcode = event['detail'];
      this.getBarcodeInfo(this._barcode);
    }

    constructor (
        private _buyerInfoResource: BuyerInfoService,
        private _timerService: TimerService,
        public _systemMesService: SystemMessageService
    ) {
      this.defineDevice();
    }

    public ngOnInit(): void {
        this.myTimeOut = '';
        this.timeoutBarCodeId = '';
        this.standbyMode = false;
        this.barcodeInfo = {};
        this.barcode = '';
        this.timeoutSeconds = '';
        this.is_weight = false;
        this.res_time = '';

        this.IMAGE_URL = require('../../../../images/scan.png');

        this._showInput = false;
        this._timerService.startTimer();
        this._timerrr = this._timerService.getTimer();
    }

    private defineDevice(): void {
      if (window['Android']) {
        this._isDesktop = false
      } else {
        this._isDesktop = true
      }
    }

    public getBarcodeInfo (barcode = ''): void {
        let info: any = this._buyerInfoResource
                            .getBuyerInfo(barcode);
        info.subscribe(
            (res: any) => {
                info = res.data;
                this.getBarcodeInfo2(res);
            },
            (err: any) => {
              this._systemMesService.systemErrorMessage = err;
            }

        );
    }

    private clearAll() {
      this.myTimeOut = null;
      this.timeoutBarCodeId = null;
      this.standbyMode = false;
      this.barcodeInfo = {};
      this.barcode = null;
      this.timeoutSeconds = null;
      this.is_weight = false;
      this.res_time = '';
    }

    private checkSubscribe() {
      this._waittime = 30;
        if (this.t === undefined) {
            this.t = this._timerrr
                .subscribe(
                    (res_time: any) => {
                        this.res_time = res_time;
                        if (this.res_time === this._waittime) {
                            this.clearAll();
                            this.t.unsubscribe();
                        }
                    }
                );
        } else {
            this.t.unsubscribe();
            this.t = this._timerrr.subscribe(
                (res_time: any) => {
                    this.res_time = res_time;
                    if (this.res_time === this._waittime) {
                        this.clearAll();
                        this.t.unsubscribe();
                    }
                }
            );
        }
    }

    public getBarcodeInfo2 (response: any): void {
      this.checkSubscribe();
          if (response.postgres) {
            this.postgresOut(response);
          } else {
            this._systemMesService.systemErrorMessage = response.errMsg;
            this.standbyMode = false;
            this.rbs.finalScreen();
          }
    }

    public postgresOut (response: any): void {
      if (response.data.errMsg) {
        this._systemMesService.systemErrorMessage = response.data.errMsg;
        this.standbyMode = false;
      } else {
        if (response.data[0]) {
          this.standbyMode = true;
          this.barcode = null;
          this.barcodeInfo = response.data[0];
          this.barcodeInfo.name = this.barcodeInfo.waresname;
          this.barcodeInfo.total = this.barcodeInfo.waressumma;
          this.barcodeInfo.quant = this.barcodeInfo.waresamount;
          this.barcodeInfo.unit = this.barcodeInfo.measure_code;
          this.barcodeInfo.barcode = this.barcodeInfo.barcode;
          this.barcodeInfo.currency = 'руб';
        } else {
          this._systemMesService.systemErrorMessage = 'Информация о товаре по указанному штрих-коду не найдена.';
          this.barcode = null;
          this.standbyMode = false;
        }
      }
      this.rbs.finalScreen();
    }

    public onEnter(event: any): void {
        if (event.keyCode === 13) {
            this.getBarcodeInfo();
        }
    }
}
