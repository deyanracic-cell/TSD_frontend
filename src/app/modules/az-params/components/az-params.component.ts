import { Component, OnInit, ViewChild } from '@angular/core';
import { AzParamsService } from '../services/az-params.service';
import { CapacityModalComponent } from './modal/capacity/capacity';
import { WaresService } from '../../shared/services/wares.service';
import { DepthModalComponent } from './modal/depth/depth';
import { FaceModalComponent } from './modal/face/face';
import { SystemMessageService } from '../../shared/services/system-message.service';
import { PlanogramParametersService } from '../services/planogram-parameters.service';
import { AreYouSureComponent } from '../../shared/components/are-you-sure/are-you-sure.component';
import { BarcodeService } from '../../shared/services/barcode.service';
import { RequestBlockScreenComponent } from '../../shared/components/request-block-screen/request-block-screen.component';
import { ComponentHandlers, ResponseHandle } from '../../../helpers/handlers';
import { finalize, switchMap, tap } from 'rxjs/operators';
import { of } from 'rxjs';

@ComponentHandlers()
@Component({
    selector: 'app-az-params',
    templateUrl: './az-params.component.html',
})
export class AzParamsComponent implements OnInit {

    @ViewChild(CapacityModalComponent)
    capacityModalComponent: CapacityModalComponent;

    @ViewChild(DepthModalComponent)
    depthModalComponent: DepthModalComponent;

    @ViewChild(FaceModalComponent)
    faceModalComponent: FaceModalComponent;

    @ViewChild(AreYouSureComponent)
    ays: AreYouSureComponent;

    @ViewChild(RequestBlockScreenComponent)
    rbs: RequestBlockScreenComponent;

    private taskRefillDefaultQuantity: any;
    wares: any;
    private waresTasks: any;
    private waresRestSite: any;
    private _code: string;
    private isMobileBrowser: boolean;
    private header: string;
    _viewData: boolean;
    private _barcode: string;
    private _wares: any;
    _showTable = false;

    viewAorder: boolean = true;
    scannedSite: Object;
    scannedWare: Object;
    actionObject: Object;
    private _scannedData: Array<Object>|null;
    private _primarySite: Object;

    private handleMessage: MessageHandler;

    get scannedData() {
      return this._scannedData
    }

    set scannedData(value) {
      delete this._primarySite;
      this._scannedData = value;
      if (!this._scannedData) {
        this.rbs.finalScreen();
      } else {
        this._primarySite = this._scannedData.find(site => site['basic']);
        if (!this._primarySite) {
          this.handleMessage('Укажите основное местоположение');
        }
        this.rbs.setDownloadScreen();

        if (this.viewAorder) {
          this._azParamsInfoResource.getWaresInfo(this.scannedWare['barcode']).subscribe(
            res => {
              this.fillWaresInfo(res);
              this.rbs.finalScreen();
            },
            err => {
              this.handleMessage('База автозаказа недоступна, попробуйте позже');
              delete this.scannedWare;
            }
          )
        }
        /*this.rbs.setDownloadScreen();
        this._azParamsInfoResource.getWaresInfo(this.scannedWare['barcode']).subscribe(
          (res: any) => {
            /!*this._scannedData.forEach(
              site =>
                !res['wares']['VISUAL_DEPTH'] || Object.assign(site, {depth: parseFloat(res['wares']['VISUAL_DEPTH'])})
            );*!/
            this.rbs.finalScreen();
          },
          (err: any) => this.handleMessage(err)
        );*/
      }
    }

    constructor(
        private _azParamsInfoResource: AzParamsService,
        private _waresService: WaresService,
        private systemMessageService: SystemMessageService,
        private planogramService: PlanogramParametersService,
        private barcodeService: BarcodeService
    ) {}

    ngOnInit() {
        this.header = 'Параметры автозаказа';
        this.isMobileBrowser = false;
        this._viewData = false;
        this.systemMessageService.clearMessages();
    }

    changeOn(event: any): void {
      this.systemMessageService.clearMessages();
      this.rbs.setDownloadScreen();
      this.barcodeService.identifyBarcode(event['value']).subscribe(
        (res: Object) => this.handleIdentifyBarcode(res),
        (err: any) => this.handleMessage(err)
      );
    }

    onScan(barcode) {
      this.changeOn({value: barcode})
    }

    @ResponseHandle()
    private handleIdentifyBarcode(ans: Object): void {
      switch (ans['barcodetype']) {
        case 'SITE':
          if (!this.scannedWare) {
            this.handleMessage('Отсканируйте товар');
          } else if (this.scannedData && this.scannedData.some(site => site['barcode'] === ans['barcode'])) {
            this.handleMessage('МП уже привязано к данному товару');
          } else {
            const basic = !this.scannedData || !this.scannedData.length;
            this.scannedSite = ans;
            const params = {
              data: [
                {
                  code: this.scannedWare['data']['code'],
                  barcode: ans['barcode'],
                  face: 0,
                  depth: (this.scannedData && this.scannedData[0] && this.scannedData[0]['depth']) ? this.scannedData[0]['depth'] : 0,
                  capacity: 0,
                  basic: basic
                }
              ]
            };
            this.planogramService.setPlanogramParameters(params)
              .subscribe(
                (res: any) => {
                  this.handleSetPlanogramParameters(res)
                  this.rbs.finalScreen()
                },
                (err: any) => this.handleMessage(err)
              );
          }
          break;
        case 'WARES':
          this.scannedWare = ans;
          this.getPlanogramParameters(ans['barcode']);
          break;
        default:
          this.handleMessage('Не верный тип штрихкода');
          break;
      }
    }

    private getPlanogramParameters(barcode): void {
      this.rbs.setDownloadScreen();
      this.planogramService.getPlanogramParameters(barcode)
        .pipe(
          tap((res: any) => {
            if (res.setRBS !== undefined) {
              this.viewAorder = res.setRBS
            }
        }))
        .subscribe(
          (res: any) => {
            this.handleGetPlanogramParameters(res)
            this.rbs.finalScreen()
          },
          (err: any) => {
            this.handleMessage("База HMS недоступна, попробуйте позже");
            delete this.scannedWare;
          }
        );
    }

    @ResponseHandle()
    private handleSetPlanogramParameters(ans: Object): void {
      this.getPlanogramParameters(this.scannedWare['barcode']);
    }

    @ResponseHandle()
    private handleGetPlanogramParameters(ans: Object): void {
      this.scannedData = ans['data'];
    }

    fillWaresInfo(ans) {
      const wares = ans['wares'] || ans['data'];
      this.wares = {
        DEPTH: +wares['VISUAL_DEPTH'],
        FACE: +wares['VISUAL_FACE'],
        VISUAL_AMOUNT: +wares['VISUAL_AMOUNT'],
        UNITNAME: wares['WNAME']
      };
    }

    deleteSite(site: Object): void {
      this.actionObject = site;
      this.ays.open('Подтвердите действие', 'Хотите отвязать местоположение?', '', 'delete');
    }

    setBasicSite(site: Object): void {
      if (site['basic']) {
        this.handleMessage('Местоположение уже основное', 'warn');
      } else {
        const params = {
          data: [
            Object.assign(
              {code: this.scannedWare['data']['code']},
              site,
              {basic: true}
            )
          ]
        };
        if (this._primarySite) {
          params['data'].push(Object.assign(
            {code: this.scannedWare['data']['code']},
            this._primarySite,
            {basic: false},
            )
          );
        }
        this.rbs.setDownloadScreen();
        this.planogramService.setPlanogramParameters(params).subscribe(
          (res: Object) => this.handleSetPlanogramParameters(res),
          (err: any) => this.handleMessage(err)
        );
      }
    }

    handleAys(event: Event): void {
      if (event['modificator'] === 'delete' && event['value']) {
        const args = {
          face: 0,
          depth: this.actionObject['depth'],
          capacity: 0,
        };
        this.scannedData.forEach(item => {
          if (item['barcode'] !== this.actionObject['barcode']) {
            args['face'] += item['face'];
            args['capacity'] += item['capacity'];
          }
        });
        this.rbs.setDownloadScreen();
          this.planogramService
                .delPlanogramParameters(this.scannedWare['data']['code'], this.actionObject['barcode'])
                .pipe(finalize(() => this.rbs.finalScreen()))
                .subscribe(
              (res: Object) => this.handleDelPlanogramParameters(res),
              (err: any) => this.handleMessage(err)
            )

      }
    }

    private handleDelPlanogramParameters(ans: Object): void {
      if (!ans['error']) {
        this._scannedData = this._scannedData.filter(site => site['barcode'] !== this.actionObject['barcode']);
        this.handleMessage('Местоположение отвязано', 'success');
      } else {
        this.handleMessage(ans['mes']);
      }
      if (this.actionObject['basic']) {
        delete this._primarySite;
      }
      delete this.actionObject;
    }

    /*private initVars() {
        this.waresTasks = {
            refill: {
                isExists: false,
                quantity: 999
            },
            printCheck: {
                isExists: false
            }
        };

        this.waresRestSite = {
            data: [],
            total: 0
        };

        this.wares = {
            'LASTDATESALE': '',
            'SALEAMOUNT': '',
            'AVGSALEAMOUNT': '',
            'SALEPRICE': '',
            'RESTAMOUNT': '',
            'UNITNAME': '',
            'MPO': '',
            'LASTDATEINCOME': '',
            'CURRENCY': '',
            'WNAME': '',
            'WSTATUS': '',
            'ISSHARE': '',
            'ORDERRESTRICT': '',
            'SALERESTRICT': '',
            'tooltip': '',
         //   'code' : '', // код товара
            'VISUAL_FACE' : '', // – фэйс для ВП
            'VISUAL_DEPTH' : '', // – глубина для ВП
            'CAPACITY' : ''// – вместимость места продаж
        };
    }

    private getWaresInfo(barcode: string) {
        this._azParamsInfoResource
            .getWaresInfo(barcode)
            .subscribe(
                (res: any) => this.fillWaresInfo(res),
                (err: any) => this.handleMessage('Ошибка запроса в автозаказе')
            );
    }

    private fillWaresInfo(dataFromServer: any) {
        const wares: any = dataFromServer.wares;
        this._wares = wares;
        if (wares !== {}) {
            this._showTable = true;
            this.wares = {
                'LASTDATESALE': wares.LASTDATESALE,
                'SALEAMOUNT': wares.SALEAMOUNT,
                'AVGSALEAMOUNT': wares.AVGSALEAMOUNT,
                'SALEPRICE': wares.SALEPRICE,
                'RESTAMOUNT': wares.RESTAMOUNT,
                'UNITNAME': wares.UNITNAME,
                'MPO': wares.MPO,
                'LASTDATEINCOME': wares.LASTDATEINCOME,
                'CURRENCY': wares.CURRENCY,
                'WNAME': wares.WNAME,
                'WSTATUS': wares.WSTATUS,
                'ISSHARE': wares.ISSHARE,
                'ORDERRESTRICT': wares.ORDERRESTRICT,
                'SALERESTRICT': wares.SALERESTRICT,
                'VISUAL_FACE': wares.VISUAL_FACE,
                'VISUAL_DEPTH': wares.VISUAL_DEPTH,
                'CAPACITY': wares.CAPACITY,
                'VP': wares.VISUAL_FACE * wares.VISUAL_DEPTH,
                'WCODE': wares.WCODE
              //  'tooltip': this.makeWaresTooltip(wares)
            };
        } else {
            this.handleMessage('Запрос пустой');
        }
        this._viewData = true;
    }

    private makeWaresTooltip(wares: any): string {
        return  'Код: '  + wares.WCODE           + ',' +
            'Фэйс для ВП: '   + wares.VISUAL_FACE    + ',' +
            'Глубина для ВП: '  + wares.VISUAL_DEPTH         + ',' +
            'Вместимость места продаж: '    + wares.CAPACITY ;
    }

    private getWaresTasks(wares: any) {
        this._azParamsInfoResource
            .getTaskRefill(this._code)
            .subscribe(
                (res: any) => {},
                (err: any) => {}
            );
    }

    private getWaresRestSiteInfo(code: string) {
        this._azParamsInfoResource
            .getRestSiteInfo(code)
            .subscribe(
                (res: any) => {
                    this.waresRestSite = res[0];
                    this.waresRestSite.total = this.finalAmount(res[0]);
                },
                (err: any) => this.handleMessage(err)
            );
    }

    private finalAmount(dataFromServer: any): number {
        let total = 0;

        dataFromServer.data.forEach(function (item: any) {
            total += item.amount;
        });

        return Math.round(total * 100) / 100;
    }

    private fillRestSiteInfo(dataFromServer: any) {
        const data: any = dataFromServer.data;
        const error: boolean = dataFromServer.error;
    }

    private updateRefillTask(isEnd: boolean) {
        let waresSet: any;
        if (isEnd) {
            waresSet = this.taskRefillDefaultQuantity;
            this.waresTasks.refill.quantity = 999;
            this.waresTasks.refill.isExists = false;
        } else {
            waresSet = [
                {
                    customAmount: this.waresTasks.refill.quantity,
                    WCODE: this._barcode,
                    waresStatus: 0
                }
            ];
        }

        this._azParamsInfoResource
            .updateRefillTask(waresSet)
            .subscribe(
                (res: any) => {
                    if (res[0].error === false) {
                        this.waresTasks.refill.isExists = true;
                        this.handleMessage(res[0].mes, 'success');
                    }
                },
                (err: any) => console.error(err)
            );
    }*/
    getYParams() {
      let yParam = "";

      if (this.viewAorder) {
        yParam = this.wares['UNITNAME']
      }
      return yParam
    }

    getXParams() {
      let xParam = "";
      if (this.viewAorder) {
        xParam = this.actionObject['face']
      }
      return xParam
    }

    private openCapacityWindow(x: any): void {
      if (!this._primarySite) {
        this.handleMessage('Укажите основное местоположение');
      } else {
        this.actionObject = x;
        this.capacityModalComponent.open(this.getXParams(), this.getYParams());
      }
    }

    openDepthWindow(x: any): void {
      if (!this._primarySite) {
        this.handleMessage('Укажите основное местоположение');
      } else {
        this.actionObject = x;
        this.depthModalComponent.open(this.actionObject['depth'], this.wares['UNITNAME']);
      }
    }

    openFaceWindow(x: any): void {
      if (!this._primarySite) {
        this.handleMessage('Укажите основное местоположение');
      } else {
        this.actionObject = x;
        this.faceModalComponent.open(this.getXParams(), this.getYParams());
      }
    }


     changeOnCapacity(event: any): void {
         this.systemMessageService.clearMessages();
         if (event.value === true) {
           this.actionObject['face'] = event['face'] ? parseFloat(event['face']) : this.actionObject['face'];
           this.actionObject['depth'] = event['depth'] ? parseFloat(event['depth']) : this.actionObject['depth'];
           this.actionObject['capacity'] = event['capacity'] ? parseFloat(event['capacity']) : this.actionObject['capacity'];
           const args = {
             face: 0,
             depth: this.actionObject['depth'],
             capacity: 0,
           };
           this.scannedData.forEach(item => {
             args['face'] += item['face'];
             args['capacity'] += item['capacity'];
           });
           this.rbs.setDownloadScreen();
           this.handleSetWaresInfo()


         }
    }

    private handleSetWaresInfo(): void {
      const params = {
        data: [
          Object.assign({code: this.scannedWare['data']['code']}, this.actionObject)
        ]
      };
      this.planogramService.setPlanogramParameters(params).subscribe(
        (res: Object) => this.handleSetPlanogramParameters(res),
        (err: any) => this.handleMessage(err)
      );
    }
}
