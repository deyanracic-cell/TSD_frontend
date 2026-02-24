import { Component, OnInit, ViewChild } from '@angular/core';
import { ShopReportMenuComponent } from '../shop-report-menu/shop-report-menu.component';
import { GetShopInfoService } from '../../services/get-shop-info.service';
import { ShopReportDataService } from '../../services/shop-report-data.service';
import { SystemMessageService } from '../../../shared/services/system-message.service';
import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';
import { RequestBlockScreenService } from '../../../shared/services/request-block-screen.service';
import { GetShopListService } from '../../services/get-shop-list.service';
import * as d3 from "d3";
// import second = d3.time.second;
import { ActivatedRoute } from '@angular/router';
import { GetTotalShopReportService } from '../../../shared/services/get-total-shop-report.service';
import { GetPeridShopReportBySegmentsService } from '../../services/get-perid-shop-report-by-segments.service';
import { SegmentSelectorComponent } from '../segment-selector/segment-selector.component';
import { GetTodayShopReportService } from '../../services/get-today-shop-report.service';
import { GetSegmentsListService } from '../../services/get-segments-list.service';
import {GetAllDataByShopService} from "../../services/get-all-data-by-shop.service";

@Component({
  selector: 'app-shop-report-period',
  templateUrl: './shop-report-period.component.html',
  styleUrls: ['./shop-report-period.component.css']
})
export class ShopReportPeriodComponent implements OnInit {
  @ViewChild(ShopReportMenuComponent)
   sRMC: ShopReportMenuComponent;
  @ViewChild(RequestBlockScreenComponent)
   rbs: RequestBlockScreenComponent;

  private params: any;
  public _dateTo: any;
  public _dateFrom: any;
  // _isDesktop: boolean;
  public shopsData: any;
  private yesterday: any;
  private date: any;
  public load: boolean;
  public _summaTO: number;
  public _summaArtic: number;
  public _summaClnts: number;
  public _summaTOPrc: number;
  public _summaArticPrc: number;
  public _summaClntsPrc: number;
  public _summaTOFct: number;
  public _summaClntsFct: number;
  public _summaArticFct: number;
  private sortValue: string;
  private dateComp: string;
  public sortCounter: boolean;
  public sortTable: string;
  private shopsList: Array<Object>;
  public tooltip: any = {
    value: {},
    opacity: 0,
    posLeft: 900,
    posTop: 900,
    timer: false,
    display: 'none'
  };
  private alive: boolean = true;
  private fSummaryData: Array<any>;
  private prevChosData: string;
  private prevChosOptSel: string;
  private _marginSum: number;
  public _planExecCompile: boolean = false;
  public ddlflSumma: number;
  public ddlflQuantity: number;
  public ddlflCustomer: number;
  private counter: number;


  constructor(public _shopReportMenu: ShopReportMenuComponent,
              private _getShopInfoService: GetShopInfoService,
              public _shopReportDataService: ShopReportDataService,
              public _systemMesService: SystemMessageService,
              public _requestBlockScreenService: RequestBlockScreenService,
              private _getShopsListService: GetShopListService,
              private route: ActivatedRoute,
              private _getTotalShopReport: GetTotalShopReportService,
              private _getShopReportBySegments: GetPeridShopReportBySegmentsService,
              private _segmentSelectorComp: SegmentSelectorComponent,
              private _getShopReportToday: GetTodayShopReportService,
              private _getSegmentsList: GetSegmentsListService,
              private _getAllDataByShop: GetAllDataByShopService
  ) {}

  ngOnInit() {
    this._shopReportDataService._lflDinamics = false;
    this.load = true;
    this._shopReportDataService._segmentChosen = this._shopReportDataService._segmentChosen ?
      this._shopReportDataService._segmentChosen : {'wareCode': '', 'segmentName': ''};
    this._shopReportDataService._shopChosen = this._shopReportDataService._shopChosen ?
      this._shopReportDataService._shopChosen : {'name': '', 'shopNumb': '', 'olapCode': ''};
    this.route.queryParams
      .takeWhile(() => this.alive)
      .subscribe(
        (params: any) => {
        this.load = true;
        this._shopReportDataService._dateSelector = params.mode || 'day';
        this._shopReportDataService._shopMode =  this._shopReportDataService._shopMode || 'ТО';

        if (this._shopReportDataService._dateSelector === 'day' && !this._shopReportDataService._dateChosen) {
          this._shopReportDataService._dateChosen = params.dateChosen
        }
        this.prepareParams();
    });
}
  swipe(action) {
    if (this._shopReportDataService._shopMode === 'Проникновение') {
      if (action === 'swipeleft') {
        this._shopReportDataService._shopMode = 'Клиенты';
      }
    }
    else {
      if (this._shopReportDataService._shopMode === 'Клиенты') {
        if (action === 'swipeleft') {
          this._shopReportDataService._shopMode = 'ТО';
        }
        else {
          this._shopReportDataService._shopMode = 'Проникновение';
        }
      }
      else {
        if (this._shopReportDataService._shopMode === 'ТО') {
          if (action === 'swipeleft') {
            this._shopReportDataService._shopMode = 'Артикул';
          }
          else {
            this._shopReportDataService._shopMode = 'Клиенты';
          }
        }
        else {
          if (this._shopReportDataService._shopMode === 'Артикул') {
            if (action === 'swipeleft') {
              this._shopReportDataService._shopMode = 'Маржа';
            }
            else {
              this._shopReportDataService._shopMode = 'ТО';
            }
          }
          else {
            if (this._shopReportDataService._shopMode === 'Маржа') {
              if (action === 'swipeleft' && this._shopReportDataService._dateSelector === 'day') {
                this._shopReportDataService._shopMode = 'ПланПериод';
            }
              if (action === 'swiperight') {
                this._shopReportDataService._shopMode = 'Артикул';
              }
            }
            else {
              if (this._shopReportDataService._shopMode === 'ПланПериод') {
                if (action === 'swiperight') {
                  this._shopReportDataService._shopMode = 'Маржа';
                }
              }
            }
          }
        }
      }
    }
    this.sortCounter = false;
    this.sortByValues('DDLFL', 'fourth');
  }

  press (action, item) {
    this._shopReportDataService._shopChosen = {
      'olapCode': (item.shop_code || item.olapCode).toString(),
      'shopNumb': item.shopNumb,
      'name': item.name
    };
    if (!this._shopReportDataService._shopChosen['name']) {
      this._shopReportDataService._optSelect = 'segment';
      this._shopReportDataService._segmentChosen = {
        'wareCode': item.segment_code.toString(),
        'segmentName': item.segmentName
      }
    }
    else {
      this._shopReportDataService._optSelect = 'shop';
    }
    this.prepareParams();
  }

  private prepareParams() {
    this.load = true;
    this.counter = 0;
    this._requestBlockScreenService.counter = 0;
    this.rbs.setDownloadScreen();
    this.date = new Date;
    this.yesterday = new Date;
    this.sortCounter = false;
    this.sortTable = '';
    this.yesterday.setDate(this.yesterday.getDate() - 1);
    if (this._shopReportDataService._dateSelector === 'month') {
      let curDate: string = ('0' + (this.yesterday.getMonth() + 1).toString()).slice(-2) + '-' + this.yesterday.getFullYear().toString();
      if (this._shopReportDataService._monthChosen && ((this._shopReportDataService._monthChosen.slice(-2) + '-' + this._shopReportDataService._monthChosen.slice(0, 4))
        !== curDate)) {
        let maxDays = new Date (parseInt(this._shopReportDataService._monthChosen.slice(0, 4)),
          parseInt(this._shopReportDataService._monthChosen.slice(-2)), 0).getDate();
        this._dateTo = this._shopReportDataService._monthChosen.slice(0, 4) + '-' + this._shopReportDataService._monthChosen.slice(-2)
          + '-' + maxDays.toString();
        this._dateFrom = this._shopReportDataService._monthChosen.slice(0, 4) + '-' + this._shopReportDataService._monthChosen.slice(-2)
          + '-01';
      }
      else {
        this._dateTo = this.yesterday;
        this._dateTo = this.yesterday.getFullYear() + '-' + ('0' + (this.yesterday.getMonth() + 1)).slice(-2) +
            '-' + ('0' + this.yesterday.getDate()).slice(-2);
        this.dateComp = 'DD';
        if (this.date.getDate() === 1) {
          this._dateFrom = this.date.getFullYear() + '-' + ('0' + this.date.getMonth()).slice(-2) +
            '-' + ('0' + this.date.getDate()).slice(-2);
        }
        else {
          this.date.setDate(1);
          this._dateFrom = this.date.getFullYear() + '-' + ('0' + (this.date.getMonth() + 1)).slice(-2) +
            '-' + ('0' + this.date.getDate()).slice(-2);
        }
        this._shopReportDataService._monthChosen = this._dateTo.slice(0, 4) + '-' + this._dateTo.slice(5, 7);
      }
    }
      else {
      this.dateComp = 'LFL';
        if (this._shopReportDataService._dateChosen) {
          this._dateTo = this._shopReportDataService._dateChosen;
          this._dateFrom = this._shopReportDataService._dateChosen;
        }
        else {
          this._dateTo = this.yesterday;
          this._dateTo = this.yesterday.getFullYear() + '-' + ('0' + (this.yesterday.getMonth() + 1)).slice(-2) +
          '-' + ('0' + this.yesterday.getDate()).slice(-2);
          this._dateFrom = this._dateTo;
          this._shopReportDataService._dateChosen = this._dateTo;
          if (!this._shopReportDataService._monthChosen) {
            this._shopReportDataService._monthChosen = this._dateTo.slice(0, 4) + '-' + this._dateTo.slice(5, 7);
          }
        }
    }
    this.shopsData = [];
    this.shopsList = [];
    this._shopReportDataService._optSelect = this._shopReportDataService._optSelect || 'all';
    if (this._shopReportDataService._shopChosen) {
      // if (this._shopReportDataService._shopChosen['olapCode']) {
      if (this._shopReportDataService._optSelect === 'shop') {
        this.rbs.setDownloadScreen();
        // this.getAllDataByShop();
        this.getSegments();
        // this._segmentSelectorComp.getSegmentsList();
        // let self = this;
        // this._segmentSelectorComp.getSegmentsList();

        // this._requestBlockScreenService.maxCounter = this._shopReportDataService._segmentsList.length;
        // this.getShopChosenData();
      }
      else {
        this.getShopsList()
      }
    }
    else {
      this.getShopsList()
    }
  }

  private getSegments() {
     this._getSegmentsList.get().subscribe(
         (res: any) => {
           this._shopReportDataService._segmentsList = res['data'];
           let self = this;
           this._shopReportDataService._segmentsList = this._shopReportDataService._segmentsList.filter(function (a) {
            return self.filterSegmFunc(a)
           });
           this._requestBlockScreenService.maxCounter = this._shopReportDataService._segmentsList.length * 2;
           this.getShopChosenData();
         },
       (err: any) => this.errMes(err)
     );
  }

  // private getAllDataByShop() {
  //   this.params = {
  //     'dateFrom': this._shopReportDataService._dateChosen,
  //     'dateTo': this._shopReportDataService._dateChosen,
  //     'olapCode': this._shopReportDataService._shopChosen['olapCode']
  //   };
  //   debugger;
  //   this._getAllDataByShop.get(this.params)
  //     .subscribe(
  //       (res: any) => {
  //         debugger;
  //       }
  //     )
  // }

  private getShopsList() {
    this._getShopsListService.getShopsList()
      .takeWhile(() => this.alive)
      .subscribe(
        (result: any) => {
          let shopAr: Array<Object> = [];
          result['shops'].forEach(function (item: any) {
            shopAr.push({
              'olapCode': item.olapCode,
              'name': item.name,
              'shopNumb': parseInt(item.name.slice(-2))
            })
          });
          this.shopsList = shopAr;
          this._shopReportDataService._shopsList = shopAr;

          this._requestBlockScreenService.maxCounter = this.shopsList.length * 2;
          if (this._shopReportDataService._optSelect === 'segment') {
            this.getSegmentShopData();
          }
          else if (this._shopReportDataService._optSelect === 'all') {
            this.getTotalShopData();
          }
        },
        (err: any) => this.errMes(err)
      )
  }

  private getSegmentShopData() {
    if (this.counter === this._shopReportDataService._shopsList.length) {
      // this._shopReportDataService._optSelect = 'segment';
      this.calculateValues();
    }
    else {
      this.params = {
        'olapCode': this._shopReportDataService._shopsList[this.counter]['olapCode'],
        'dateFrom': this._dateFrom,
        'dateTo': this._dateTo,
        'dateComp': this.dateComp,
        'segmentCode': this._shopReportDataService._segmentChosen['wareCode']
      };
      this._getShopInfoService.getShopInfo(this.params)
        .takeWhile(() => this.alive)
        .subscribe(
          (res: any) => {
            if (!res.errMsg) {
              res.data[0]['name'] = this._shopReportDataService._shopsList[this.counter]['name'];
              res.data[0]['shopNumb'] = this._shopReportDataService._shopsList[this.counter]['name'].slice(-2);
              res.data[0]['olapCode'] = this._shopReportDataService._shopsList[this.counter]['olapCode'];
              this.shopsData.push(res.data[0]);
            }
            else {
              this.shopsData.push({
                'name': this._shopReportDataService._shopsList[this.counter]['name'],
                'shopNumb': this._shopReportDataService._shopsList[this.counter]['name'].slice(-2),
                'olapCode': this._shopReportDataService._shopsList[this.counter]['olapCode'],
                'errMsg': res.errMsg
              });
            }
            this._requestBlockScreenService.counter++;
            this.counter++;
            this.getSegmentShopData();
          },
          (err: any) => this.errMes(err)
        );
    }
  }

  private getTotalShopData() {
    if (this.counter === this._shopReportDataService._shopsList.length) {
      this.counter = 0;
      // this._shopReportDataService._optSelect = 'all';
      if (this.dateComp === 'LFL') {
        this.dateComp = 'DD'
      } else {
        this.dateComp = 'LFL'
      }
      this.getTotalShopDataLFL();
      // this.calculateValues();
    }
    else {
      this.params = {
        'olapCode': this._shopReportDataService._shopsList[this.counter]['olapCode'],
        'dateFrom': this._dateFrom,
        'dateTo': this._dateTo,
        'dateComp': this.dateComp,
    };
      this._getTotalShopReport.getTotalShopReport(this.params)
        .takeWhile(() => this.alive)
        .subscribe(
          (res: any) => {
            res.data[0]['name'] = this._shopReportDataService._shopsList[this.counter]['name'];
            res.data[0]['shopNumb'] = this._shopReportDataService._shopsList[this.counter]['name'].slice(-2);
            res.data[0]['olapCode'] = this._shopReportDataService._shopsList[this.counter]['olapCode'];
            this.shopsData.push(res.data[0]);
            this._requestBlockScreenService.counter ++;
            this.counter ++;
            this.getTotalShopData();
          },
          (err: any) => {
            this.shopsData.push({
              'data': [{}],
              'errMsg': err
            });
            this._requestBlockScreenService.counter ++;
            this.counter ++;
            this.getTotalShopData();

          }
        );
    }
  }

  private getTotalShopDataLFL () {
     if (this.counter === this._shopReportDataService._shopsList.length) {
      this.calculateValues();
    } else {
        this.params = {
          'olapCode': this._shopReportDataService._shopsList[this.counter]['olapCode'],
          'dateFrom': this._dateFrom,
          'dateTo': this._dateTo,
          'dateComp': this.dateComp,
        };
         this._getTotalShopReport.getTotalShopReport(this.params)
        .takeWhile(() => this.alive)
        .subscribe(
          (res: any) => {
            this.shopsData[this.counter]['LFLDDSum'] = res.data[0]['summa'];
            this.shopsData[this.counter]['LFLDDCustomer'] = res.data[0]['customer'];
            this.shopsData[this.counter]['LFLDDQuantity'] = res.data[0]['quantity'];
            this.shopsData[this.counter]['LFLDDSum_prog'] = res.data[0]['summa_prog'];
            this.shopsData[this.counter]['LFLDDCustomer_prog'] = res.data[0]['customer_prog'];
            this.shopsData[this.counter]['LFLDDQuantity_prog'] = res.data[0]['quantity_prog'];
            this._requestBlockScreenService.counter ++;
            this.counter ++;
            this.getTotalShopDataLFL();
          },
          (err: any) => {
            this._requestBlockScreenService.counter ++;
            this.counter ++;
            this.getTotalShopDataLFL();
          },
        );
     }
  }

  private getShopChosenData() {
    if (this.counter === this._shopReportDataService._segmentsList.length) {
      this.calculateValues();
    }
    else {
      this.params = {
        dateFrom: this._dateFrom,
        dateTo: this._dateTo,
        olapCode: this._shopReportDataService._shopChosen['olapCode'],
        segment_code: this._shopReportDataService._segmentsList[this.counter]['wareCode'],
        dateComp: this.dateComp
      };
      this._getShopReportBySegments.getData(this.params)
        .takeWhile(() => this.alive)
        .subscribe(
          (res: any) => {
            if (res.data !== null && res.data[0]) {
              this.shopsData[this.counter] = res.data['0'];
              this.shopsData[this.counter]['segmentName'] =
                this._shopReportDataService._segmentsList[this.counter]['segmentName'];
              this.shopsData[this.counter]['wareCode'] =
                this._shopReportDataService._segmentsList[this.counter]['wareCode'];
            }
            else {
               this.shopsData[this.counter] = {};
               this.shopsData[this.counter]['segmentName'] = this._shopReportDataService._segmentsList
                 [this.counter]['segmentName']
            }
            this._requestBlockScreenService.counter++;
            this.counter++;
            this.getShopChosenData();
            },
          (err: any) => this.errMes(err)
        );
    }
  }

 public lflDinamics(item, lfl) {
    if (this._shopReportDataService._dateSelector === 'day') {
      this._shopReportDataService._lflChosen = lfl;
      this._shopReportDataService._shopLflDin = {
        'olapCode': item['olapCode'],
        'name': item['name']
      };
      this._shopReportDataService._lflDinamics = true;
    }
 }

  private errMes(err) {
    this._systemMesService.systemErrorMessage = err;
    this.load = false;
    this.rbs.finalScreen()
  }

  private calculateValues () {
    let sumTo: number = 0;
    let sumToBfr: number = 0;
    let sumClnt: number = 0;
    let sumClntBfr: number = 0;
    let sumArt: number = 0;
    let sumArtBfr: number = 0;
    let sumToFct: number = 0;
    let sumClntFct: number = 0;
    let sumArtFct: number = 0;
    let marginSum: number = 0;
    let lflddsum: number = 0;
    let lflddquantity: number = 0;
    let lflddcustomer: number = 0;
    let lflddsumBfr: number = 0;
    let lflddquantityBfr: number = 0;
    let lflddcustomerBfr: number = 0;
    this.shopsData.forEach(function (item: any) {
     sumTo += parseInt(item.summa) ? parseInt(item.summa) : 0;
     sumClnt += item.customer ? item.customer : 0;
     sumArt += item['quantity'] ? item['quantity'] : 0;
     sumToBfr += item.summa / (item.summa_prog / 100 + 1) ? item.summa / (item.summa_prog / 100 + 1) : 0;
     sumClntBfr += item.customer / (item.customer_prog / 100 + 1) ? item.customer / (item.customer_prog / 100 + 1) : 0;
     sumArtBfr += item['quantity'] / (item.quantity_prog / 100 + 1) ? item['quantity'] / (item.quantity_prog / 100 + 1) : 0;
     sumToFct += ((item.summa * 100) / item.summa_plan) ? ((item.summa * 100) / item.summa_plan) : 0;
     sumClntFct += (item.customer * 100 / item.customer_plan) ? (item.customer * 100 / item.customer_plan) : 0;
     sumArtFct += ((item['quantity'] * 100) / item.quantity_plan) ? ((item['quantity'] * 100) / item.quantity_plan) : 0 ;
     marginSum += (item['summa'] * item['margin']) ? (item['summa'] * item['margin']) : 0;
     lflddsum += parseInt(item.LFLDDSum) ? parseInt(item.LFLDDSum) : 0;
     lflddquantity += item['LFLDDQuantity'] ? item['LFLDDQuantity'] : 0;
     lflddcustomer += item.LFLDDCustomer ? item.LFLDDCustomer : 0;
     lflddsumBfr += item.LFLDDSum / (item.LFLDDSum_prog / 100 + 1) ? item.LFLDDSum / (item.LFLDDSum_prog / 100 + 1) : 0;
     lflddquantityBfr += item['LFLDDQuantity'] / (item.LFLDDQuantity_prog / 100 + 1) ? item['LFLDDQuantity'] / (item.LFLDDQuantity_prog / 100 + 1) : 0;
     lflddcustomerBfr += item.LFLDDCustomer / (item.LFLDDCustomer_prog / 100 + 1) ? item.LFLDDCustomer / (item.LFLDDCustomer_prog / 100 + 1) : 0;
    });
    this._summaTOPrc = (sumTo - sumToBfr) / sumToBfr * 100;
    this._summaClntsPrc = (sumClnt - sumClntBfr) / sumClntBfr * 100;
    this._summaArticPrc = (sumArt - sumArtBfr) / sumArtBfr * 100;
    this.ddlflSumma = (lflddsum - lflddsumBfr) / lflddsumBfr * 100;
    this.ddlflCustomer = (lflddcustomer - lflddcustomerBfr) / lflddcustomerBfr * 100;
    this.ddlflQuantity = (lflddquantity - lflddquantityBfr) / lflddquantityBfr * 100;
    this._summaTO = sumTo;
    this._summaClnts = sumClnt;
    this._summaArtic = sumArt;
    this._summaTOFct = (sumTo / sumToFct) * 100;
    this._summaClntsFct = (sumClnt / sumClntFct) * 100;
    this._summaArticFct = (sumArt / sumArtFct) * 100;
    this._marginSum = marginSum / sumTo;
    this.sortCounter = false;
    this._requestBlockScreenService.counter = 0;
    this._requestBlockScreenService.maxCounter = 0;
    this.sortByValues('DDLFL', 'fourth');
    this.load = false;
    this.rbs.finalScreen();
  }

  sortByValues (value, table) {
    let sortValCheck = this.sortValue;
    if (value === 'shopNumb') {
        this.sortValue = 'shopNumb';
        // this.sortTable = 'first'
      }
    else {
      if (this._shopReportDataService._shopMode === 'ТО') {
          if (value === 'ТО') {
            this.sortValue = 'summa';
          }
          else if (value === 'Fact') {
            this.sortValue = 'summa_plan';
          }
          else if (value === 'DDLFL') {
            this.sortValue = 'summa_prog';
          }
      }
      else if (this._shopReportDataService._shopMode === 'Проникновение') {
          if (value === 'Проникновение') {
            this.sortValue = 'customer_part';
          }
          else if (value === 'Fact') {
            return;
          }
          else if (value === 'DDLFL') {
            this.sortValue = 'customer_part_prog';
          }
      }
      else if (this._shopReportDataService._shopMode === 'Клиенты') {
          if (value === 'Клиенты') {
            this.sortValue = 'customer';
          }
          else if (value === 'Fact') {
            this.sortValue = 'customer_plan';
          }
          else if (value === 'DDLFL') {
            this.sortValue = 'customer_prog';
          }
      }
      else if (this._shopReportDataService._shopMode === 'Артикул') {
          if (value === 'Артикул') {
            this.sortValue = 'quantity';
          }
          else if (value === 'Fact') {
            this.sortValue = 'quantity_plan';
          }
          else if (value === 'DDLFL') {
            this.sortValue = 'quantity_prog';
          }
      }
      else if (this._shopReportDataService._shopMode === 'Маржа') {
          if (value === 'Маржа') {
            this.sortValue = 'margin';
          }
          else if (value === 'DDLFL') {
            this.sortValue = 'margin_prog';
          }
      }
    }
    if (sortValCheck === this.sortValue && this._shopReportDataService._sortChecker !== true &&
      this.prevChosData === this._shopReportDataService._dateSelector && this.prevChosOptSel === this._shopReportDataService._optSelect) {
      this.sortCounter = !this.sortCounter;
    }
    this.prevChosData = this._shopReportDataService._dateSelector;
    this.prevChosOptSel = this._shopReportDataService._optSelect;
    this._shopReportDataService._sortChecker = false;
    this.sortTable = table;
    let self = this;
    this.shopsData.sort(function (a: object, b: object): number {
      return self.sortShops.call(self, a, b);
    });
  }

  private sortShops(a: Object, b: Object): number {
    let self = this;
    let first = parseFloat(a[self.sortValue]);
    let second = parseFloat(b[self.sortValue]);
    first = first ? first : 0;
    second = second ? second : 0;
    let resp: number = 0;
    if (this.sortCounter) {
      if (first < second) {
        resp =  -1;
      } else if (first > second) {
        resp =  1;
      } else {
        resp = 0;
      }
    }
    else {
      if (first < second) {
        resp = 1;
      } else if (first > second) {
        resp = -1;
      } else {
        resp = 0;
      }
    }
    return resp;
  }

  modeIsChanged (event) {
    if (this._shopReportDataService._shopMode !== 'ПланПериод') {
      this.sortCounter = false;
      this.sortByValues('DDLFL', 'fourth')
    }
  }
  clickShopSegm (action, item) {
    if (!item['segmentName']) {
      this._shopReportDataService._shopChosen = {
        'olapCode': (item.shop_code || item.olapCode).toString(),
        'shopNumb': item.shopNumb,
        'name': item.name
      };
      this._shopReportDataService._optSelect = 'shop';
    }
    else {
      this._shopReportDataService._segmentChosen = {
        'wareCode': item.wareCode.toString(),
        'segmentName': item.segmentName
      };
      this._shopReportDataService._optSelect = 'segment'
    }
    // if (!this._shopReportDataService._shopChosen['name']) {
    //   this._shopReportDataService._optSelect = 'segment';
    //   this._shopReportDataService._segmentChosen = {
    //     'wareCode': item.segment_code.toString(),
    //     'segmentName': item.segmentName
    //   }
    // }
    // else {
    //   this._shopReportDataService._optSelect = 'shop';
    // }
    this.prepareParams();
  }

  dateChosenChanged () {
    if (this._shopReportDataService._shopMode === 'ПланПериод') {
      this._planExecCompile = !this._planExecCompile;
    }
    else {
      this.load = true;
      this.prepareParams();
    }
  }

   showTooltip(event, value) {
    if (this.tooltip.timer) {
      clearTimeout(this.tooltip.timer);
    }
    this.tooltip.display = 'inline-block';
    this.tooltip.value = value;
    if (this._shopReportDataService._dateSelector === 'day' && event.pageY < 340) {
      this.tooltip.posLeft = event.pageX + 'px';
      this.tooltip.posTop = event.pageY + 'px';
    }
    else if (this._shopReportDataService._dateSelector === 'month' && event.pageY < 300) {
      this.tooltip.posLeft = event.pageX + 'px';
      this.tooltip.posTop = event.pageY + 'px';
    }
    else if (this._shopReportDataService._dateSelector === 'day') {
      this.tooltip.posLeft = event.pageX + 'px';
      this.tooltip.posTop = 335 + event.view.scrollY + 'px';
    }
    else {
      this.tooltip.posLeft = event.pageX + 'px';
      this.tooltip.posTop = 250 + event.view.scrollY + 'px';
    }
    //  this.tooltip.posLeft = 50 + 'vw';
    // this.tooltip.posTop = 50 + 'vh';
    this.tooltip.opacity = 1;
    this.tooltip.timer = setTimeout(() => this.tooltip.opacity = 0, 10000);
  }

  private filterSegmFunc(a) {
    let num = a['segmentName'].split(' ');
    if (num.length < 1) {
      return false
    } else {
      num = parseInt(num[0]);
      if (!num) {
        return false
      } else if (num > 500) {
        return false
      } else {
        return true
      }
    }
  }

  private ngOnDestroy(): void {
    this.alive = false;
  }

}

