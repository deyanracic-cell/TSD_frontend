import { Component, OnInit } from '@angular/core';
import { WaresInfoService } from '../services/wares-info.service';
import { ComponentHandlers } from '../../../helpers/handlers';
import { SystemMessageService } from '../../shared/services/system-message.service';
import { ActivatedRoute, Router } from '@angular/router';
import { BuyerInfoService } from '../../shared/services/buyer-info.service';
import { RequestBlockScreenService } from "../../shared/services/request-block-screen.service";
import { RestWare } from "../models/restWare";
import { SalesWare } from "../models/salesWare";
import { PromoWare } from "../models/promoWare";
import { BuyerInfo } from "../models/buyerInfo";
import { ShelfParam } from "../models/shelfParameters";
import { filter, switchMap, tap } from "rxjs/operators";
import { BarcodeService } from "../../shared/services/barcode.service";
import { Observable } from "rxjs";
import {BarcodeWare} from "../models/barcodeWare";
import { RestService } from '../../shared/services/rest.service';
import { LoginService } from '../../shared/services/login.service';
import {SvgIconRegistryService} from "angular-svg-icon";

@ComponentHandlers()
@Component({
  selector: 'app-wares-info',
  templateUrl: './wares-info.component.html',
  styleUrls: ['./wares-info.component.scss']
})
export class WaresInfoComponent implements OnInit {

  tooltip: string;
  tooltip_promo: string;
  barcodeWare: BarcodeWare
  shelfParam: ShelfParam
  restWare: RestWare;
  salesWare: SalesWare;
  byerInfo: BuyerInfo;
  promoWare: PromoWare;
  withdrawalDate: Date;
  statusMerch: boolean;
  shopName: string;
  salesAmountDays: any
  salesAmountWeeks: any
  wareRestSite: { barcode: string, locate: string, amount: number }[] = [];
  isHiddenDay: boolean
  isHiddenWeek: boolean

  constructor(
    public wareInfoResource: WaresInfoService,
    private sms: SystemMessageService,
    private buyerInfo: BuyerInfoService,
    public router: Router,
    public route: ActivatedRoute,
    private rbs: RequestBlockScreenService,
    private barcodeService: BarcodeService,
    private _restService: RestService,
    private _loginService: LoginService,
    private iconReg: SvgIconRegistryService
  ) {
  }

  ngOnInit() {
    this.iconReg.loadSvg('../../../../../../../assets/img/icons10.svg', 'list-button').subscribe();
    this.isHiddenDay = false
    this.isHiddenWeek = false
    this.statusMerch = this._restService.auth.isMerch
    this.rbs.setDownloadScreen();
    this._loginService.getShopSettings()
      .subscribe(
        (res: any) => {
          if (!res.error) {
            this.shopName = res.shop.name;
            this.rbs.finalScreen()
          } else {
            throw new Error(res.mes);
          }
        }, (err: any) => {
          this.rbs.finalScreen();
          this.sms.systemErrorMessage = err.message || err || err.mes;
        }
      )
  }
  onSelectDays() {
    this.isHiddenDay = !this.isHiddenDay;
  }

  onSelectWeeks() {
    this.isHiddenWeek = !this.isHiddenWeek;
  }

  changeOn(event: { value: string }): void {
    this.rbs.setDownloadScreen();
    this.identifyBarcode(event.value);
  }

  onScan(value) {
    this.changeOn({value})
  }

  private fillWaresInfo(dataFromServer: any) {
    if (dataFromServer) {
      this.barcodeWare = dataFromServer;
    }
    if (this.barcodeWare) {
      this.tooltip = this.makeWaresTooltip(this.barcodeWare);
    }
  }

  private shelfParameterInfo(dataFromServer: any) {
    if (dataFromServer) {
      this.shelfParam = dataFromServer.data;
      this.shelfParam.capacity = this.fixRounding(this.shelfParam.capacity, 3)
    }
  }


  private salesInfo(dataFromServer: any) {
    if (dataFromServer.data) {
      this.salesWare = dataFromServer.data[0]
      this.salesWare.avgSaleAmount = this.fixRounding(Number((this.salesWare.avgSaleAmount / this.barcodeWare.unit.ratio)), 3)
      this.salesWare.avgSalesAmountDays = this.fixRounding(Number((this.salesWare.avgSalesAmountDays / this.barcodeWare.unit.ratio)), 3)
      this.salesAmountDays = dataFromServer.data[0].salesAmountDays.map(data => ({
        "date" : data.date,
        "quantity" : this.fixRounding(data.quantity / this.barcodeWare.unit.ratio, 3)
      }))
      this.salesAmountWeeks = dataFromServer.data[0].salesAmountWeeks.map(data => ({
        "dateStart" : data.dateStart,
        "dateFinish" : data.dateFinish,
        "quantity" : this.fixRounding(data.quantity / this.barcodeWare.unit.ratio, 3)
      }))
    }
  }

  private buyerInfoApi(dataFromServer: any) {
    if (dataFromServer.data && dataFromServer.data[0]) {
      this.byerInfo = dataFromServer.data[0]
      this.byerInfo.price = this.fixRounding(this.byerInfo.price, 2)
    }
  }

  private fixRounding(value: any, round: number) {
    if (value) {
      return value.toFixed(round)
    }
    return 0
  }

  private promoInfo(dataFromServer: any) {
    if (dataFromServer.data) {
      this.promoWare = dataFromServer.data[0]
      this.promoWare.priceByCard = this.fixRounding(this.promoWare.priceByCard, 2)
      this.tooltip_promo = this.makeWaresTooltipPromo(this.promoWare);
    }
  }

  private restInfo(dataFromServer: any) {
    if (dataFromServer.data) {
      this.restWare = dataFromServer.data[0]
      this.restWare.saleRestrict = String((Number(this.restWare.saleRestrict) / this.barcodeWare.unit.ratio))
      this.restWare.restAmount = Number((this.restWare.restAmount / this.barcodeWare.unit.ratio).toFixed(3))
    }
  }

  makeWaresTooltip(ware: BarcodeWare): string {
    return 'Код: ' + ware.code + ', ' +
      'Производитель: ' + ware.producerName + ',' +
      'Магазин: ' + this.shopName + ', ' +
      'МПП: ' + ware.mpp +
      ' ' + ware.unit.name + ', ' +
      'Сегмент: ' + ware.segment + ', ' +
      'PLU: ' + ware.plu;
  }

  makeWaresTooltipPromo(promo: PromoWare): string {
    return 'Цена по карте: ' + promo.priceByCard + ' руб.'
  }

  private identifyBarcode(code: string) {
    this.barcodeService.identifyBarcode(code)
      .pipe(
        filter(res => {
          if (res.error) {
            throw new Error(res.mes);
          }
          return true;
        }),
        switchMap(res => {
          if (res.barcodetype === 'WARES') {
            this.withdrawalDate = res.data.withdrawalDate !== '0001-01-01T00:00:00' ? res.data.withdrawalDate : null;
            this.fillWaresInfo(res.data)
            return this.getWareInfo(code);

          } else if (res.barcodetype === 'CONTROLMARK') {
            if (!res.data || !res.data.code) {
              throw new Error("Не удалось найти товар по марке.");
            }

            this.withdrawalDate = res.data.withdrawalDate !== '0001-01-01T00:00:00' ? res.data.withdrawalDate : null;
            this.fillWaresInfo(res.data)
            return this.getWareInfo(res.data.code);

          } else if (res.barcodetype === 'PRICETAG') {
            return this.barcodeService.identifyBarcode(res.wares)
              .pipe(
                tap(res0 => this.withdrawalDate = res0.withdrawalDate),
                tap(res0 => this.fillWaresInfo(res0.data)),
                tap(res0 => this.getWareInfo(res0.data)),
                switchMap(res0 => this.getWareInfo(res0.data.code)),
              )

          } else {
            throw new Error('Неверный тип штрихкода');
          }
        })
      )
      .subscribe(
        () => this.rbs.finalScreen(),
        (err: any) => {
          this.rbs.finalScreen();
          this.sms.systemErrorMessage = err.message || err || err.mes;
        }
      );
  }

  getWareInfo(code: string): Observable<any> {
    return this.wareInfoResource
      .getRestSiteInfo(code)
      .pipe(
        filter(res => {
          if (res.error) {
            throw new Error(res.mes);
          }
          return true;
        }),
        tap(res => this.wareRestSite = res.data),
        switchMap(() => this.wareInfoResource.getParametersInfo(code)
          .pipe(
            filter(res => {
              if (res.error) {
                throw new Error(res.mes);
              }
              return true;
            }),
            tap(res => this.shelfParameterInfo(res)),
            switchMap(() => this.wareInfoResource.apiPromo(code)
              .pipe(
                filter(res => {
                  if (res.error) {
                    throw new Error(res.mes);
                  }
                  return true;
                }),
                tap(res => this.promoInfo(res)),
                switchMap(() => this.wareInfoResource.apiRest(code)
                  .pipe(
                    filter(res => {
                      if (res.error) {
                        throw new Error(res.mes);
                      }
                      return true;
                    }),
                    tap(res => this.restInfo(res)),
                    switchMap(() => this.wareInfoResource.apiSales(code)
                      .pipe(
                        filter(res => {
                          if (res.error) {
                            throw new Error(res.mes);
                          }
                          return true;
                        }),
                        tap(res => this.salesInfo(res)),
                        switchMap(() => this.buyerInfo.getBuyerInfo(code)
                          .pipe(
                            filter(res => {
                              if (res.error) {
                                throw new Error(res.mes);
                              }
                              return true;
                            }),
                            tap(res => this.buyerInfoApi(res))
                          )
                        )
                      )
                    )
                  )
                )
              )
            )
          ),
        )
      )
  }

  totalQuantity(arr: { barcode: string, locate: string, amount: number }[]): number {
    return arr.reduce((acc, pallet) => acc + pallet.amount, 0)
  }
}
