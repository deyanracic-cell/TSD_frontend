import { Component, OnInit, ViewChild } from '@angular/core';
import { GetTodayShopReportService } from '../../services/get-today-shop-report.service';
import { RequestBlockScreenComponent} from '../../../shared/components/request-block-screen/request-block-screen.component';
import { SystemMessageService } from '../../../shared/services/system-message.service';
import { ShopReportDataService } from '../../services/shop-report-data.service';
import { GetShopListService } from '../../services/get-shop-list.service';
import { RequestBlockScreenService } from '../../../shared/services/request-block-screen.service';
import { GetSummaryCashDataService } from '../../services/get-today-summary-cash-data.service';
import { GetTotalShopReportService } from '../../../shared/services/get-total-shop-report.service';
import {values} from 'd3';
import { GetDayService } from '../../services/get-day.service';



@Component({
  selector: 'app-today-shop-report',
  templateUrl: './today-shop-report.component.html',
  styleUrls: ['./today-shop-report.component.css']
})
export class TodayShopReportComponent implements OnInit {
  @ViewChild(RequestBlockScreenComponent)
   rbs: RequestBlockScreenComponent;
  private date: any;
  private pastDate: any;
  public load: boolean;
  public summaryData: Array<any>;
  public fSummaryData: Array<any>;
  public summaryCashData: Array<any>;
  public planData: Array<any>;
  // public pastPlanData: Array<any>;
  public current: Array<any>;
  public tooltip: any = {
    title: '',
    opacity: 0,
    posLeft: 0,
    posTop: 0,
    timer: false
  };
  private alive: boolean = true;
  public sumTo: number;
  public sumArt: number;
  public sumClt: number;
  public sortValue: string;
  public sortCounter: boolean;
  private filterCounter: number;
  public emptyStorage: Array<any>;
  private params: any;
  private dateFrom: string;
  private dateTo: string;
  private dateComp: string;
  private planCounter: number;
  private count: number;
  private dayInPast: string;
  private indDayMonth: number;
  private indShop: number;
  private planTodIndShop: number;
  private planMonthIndShop: number;

  constructor(private _getShopReportToday: GetTodayShopReportService,
              private _systemMesService: SystemMessageService,
              public _shopReportDataService: ShopReportDataService,
              private _getShopsListService: GetShopListService,
              public _requestBlockSrceenService: RequestBlockScreenService,
              private _getSummaryCash: GetSummaryCashDataService,
              private _getTotalShopReport: GetTotalShopReportService,
              private _getDay: GetDayService
  ) { }

  ngOnInit() {
    this._shopReportDataService._dateSelector = 'today';
    this._shopReportDataService._segmentChosen = this._shopReportDataService._segmentChosen ?
      this._shopReportDataService._segmentChosen : {'wareCode': '', 'segmentName': ''};
    this._shopReportDataService._monthName = ['', 'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
      'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
    this.checkIfShopsList();
  }

  press (action, item) {
    if (!item.name) {
      this._shopReportDataService._segmentChosen = {
        'wareCode': item['segmentcode'],
        'segmentName': item.segmentName
      };
      this._shopReportDataService._shopChosen = {};
      this._shopReportDataService._optSelect = 'segment';
    }
    else {
      this._shopReportDataService._shopChosen = {
        'olapCode': item['Shop'].toString(),
        'shopNumb': item['shopNumb'].slice(-2),
        'name': item['name']
      };
      if (item['Shop'] === 5) {
        this._shopReportDataService._shopChosen['olapCode'] = 1
      }
      if (item['Shop'] === 1) {
        this._shopReportDataService._shopChosen['olapCode'] = 5
      }
      this._shopReportDataService._optSelect = 'shop';
      this._shopReportDataService._segmentChosen = {};
    }
    this.load = true;
    this.rbs.setDownloadScreen();
    this.prepareParams();
  }
  private checkIfShopsList() {
    this.load = true;
    if (this._shopReportDataService._shopsList) {
      this.prepareParams();
    }
    else {
      this.getShopsList()
    }
  }

  private getShopsList() {
    this.rbs.setDownloadScreen();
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
          this._shopReportDataService._shopsList = shopAr;
          this.prepareParams();
        },
        (err: any) => {
          this._systemMesService.systemErrorMessage = err;
          this.rbs.finalScreen();
        }
      );
  }

  private prepareParams() {
    if (this._shopReportDataService._shopMode === 'План') {
      this.load = false;
    }
    else {
      this.rbs.setDownloadScreen();
      if (!this._shopReportDataService._shopsList) {
        this.getShopsList()
      }
      // this._shopReportDataService._segmentChosen = this._shopReportDataService._segmentChosen ?
      //   this._shopReportDataService._segmentChosen : '9627';
      //
      this._shopReportDataService._planChartToTime = true;
      this.summaryData = [];
      this.fSummaryData = [];
      this.planData = [];
      // this.pastPlanData = [];
      this.emptyStorage = [];
      this.summaryCashData = [];
      this.sortCounter = false;
      this.sortValue = '';
      this.filterCounter = 0;
      this.planCounter = 0;
      this.count = 0;
      this.dateComp = 'DD';
      this.date = new Date();
      this.dateFrom = this.date.getFullYear() + '-' + ('0' + (this.date.getMonth() + 1)).slice(-2) + '-' + '01';
      this.dateTo = this.date.getFullYear() + '-' + ('0' + (this.date.getMonth() + 1)).slice(-2) + '-' +
        new Date(this.date.getFullYear(), this.date.getMonth() + 1, 0).getDate().toString();
      if (!this._shopReportDataService) {
        this._shopReportDataService._curTime = ('0' + this.date.getHours()).slice(-2) + ':' + ('0' + this.date.getMinutes()).slice(-2);
      }
      this._requestBlockSrceenService.maxCounter = this._shopReportDataService._shopsList.length;
      this._requestBlockSrceenService.counter = 0;
      this._shopReportDataService._optSelect = this._shopReportDataService._optSelect || 'all';

        this._shopReportDataService._shopMode = 'ТО';
        if (this._shopReportDataService._optSelect === 'all') {
          this._requestBlockSrceenService.maxCounter = 1;
          this.getSummaryCashData();
        }
        else if (this._shopReportDataService._optSelect === 'segment') {
          this._requestBlockSrceenService.maxCounter = 1;
          this.getSaleToday()
        }
        else {
          this.getChosenShopData()
        }
    }
  }

  private getSaleToday() {
    this._getShopReportToday.getShopReportToday({'wareCode': this._shopReportDataService._segmentChosen['wareCode']})
      .takeWhile(() => this.alive)
      .subscribe(
        (res: any) => {
          let self = this;
          res.data = res.data || {
              'errMsg': 'В магазине нет данных за сегодня',
              'olapCode': self._shopReportDataService._shopsList[self._requestBlockSrceenService.counter]['olapCode'],
              'name': self._shopReportDataService._shopsList[self._requestBlockSrceenService.counter]['name']
          };
          if (res.data.length === 0) {
            res.data['errMsg'] = 'В магазине нет данных за сегодня'
          }
          res.data.forEach( function (value) {
            value['errMsg'] = '';
            self._shopReportDataService._shopsList.forEach(function (val) {
              if (value['Shop'] === val['shopNumb']) {
                value['name'] = val['name'];
                value['shopNumb'] = val['name'].slice(-2)
              }
            });
          });
          this.summaryData = res.data;
          this._requestBlockSrceenService.counter++;
          if (this._shopReportDataService._optSelect === 'segment') {
            this.fSummaryData = this.summaryData;
            this.sortByValues('amountper');
            this.calculateValues()
          }
          else {
            this.rbs.finalScreen();
            this.load = false;
            return;
          }
        },
        (err: any) => this.errMes(err)
      )
    // }
  }

  private getSummaryCashData() {
    this._getSummaryCash.getSummaryCash()
    .takeWhile(() => this.alive)
    .subscribe(
      (res: any) => {
        let self = this;
        if (res.errMsg) {
          res.data = {
            'olapCode': self._shopReportDataService._shopsList[self._requestBlockSrceenService.counter]['olapCode'],
            'name': self._shopReportDataService._shopsList[self._requestBlockSrceenService.counter]['name'],
            'shopNumb': self._shopReportDataService._shopsList[self._requestBlockSrceenService.counter]['name'].slice(-2)
          }
        }
        else {
          res.data.forEach( function (value) {
            self._shopReportDataService._shopsList.forEach(function (shop) {
              if (shop['shopNumb'] === value['Shop']) {
                value['name'] = shop['name'];
                value['shopNumb'] = shop['name'].slice(-2)
              }
            });
            if (value['Err'] === 'Connection error') {
              value['errMsg'] = 'Не удалось получить данные с сервера'
            } else {
              value['errMsg'] = value['Err']
            }
          });
        }
        this.summaryCashData = res.data;
        this._requestBlockSrceenService.counter++;
        if (this._shopReportDataService._shopMode !== 'План') {
          this.sortByValues('Sum');
        }
        this.calculateValues();
        // this.getSummaryCashData();
      },
      (err: any) => this.errMes(err)
    )
    // }
  }

  private getChosenShopData() {
    this._requestBlockSrceenService.maxCounter = 1;
    this._requestBlockSrceenService.counter = 0;
    this._getShopReportToday.getShopReportToday({'olapCode': this._shopReportDataService._shopChosen['olapCode']})
      .takeWhile(() => this.alive)
      .subscribe(
        (res: any) => {
          let self = this;
          res.data = res.data || {
              'errMsg': 'В магазине нет данных за сегодня',
              'olapCode': self._shopReportDataService._shopsList[self._requestBlockSrceenService.counter]['olapCode']
          };
          if (res.data.length === 0) {
            res.data['errMsg'] = 'В магазине нет данных за сегодня'
          }
          res.data.forEach( function (value) {
            value['olapCode'] = self._shopReportDataService._shopsList[self._requestBlockSrceenService.counter]['olapCode'];
            value['errMsg'] = '';
          });
          this.fSummaryData = res.data;
          this.sortByValues('amountper');
          this.calculateValues();
        },
        (err: any) => this.errMes(err)
      )
  }

  private errMes(err) {
    this._systemMesService.systemErrorMessage = err;
    this.load = false;
    this.rbs.finalScreen()
  }

  private calculateValues () {
    let _sumTO: number = 0;
    let _sumArt: number = 0;
    let _sumf: number = 0;
    let _sumArtf: number = 0;
    let _sumClt: number = 0;
      if (this._shopReportDataService._optSelect === 'all') {
        this.summaryCashData.forEach(function (value) {
          _sumTO += value['Sum'] ? value['Sum'] : 0;
          _sumArt += value['Count'] ? value['Count'] : 0
        });
        this.sumTo = _sumTO / 100;
        this.sumArt = _sumArt;
        if (this.summaryCashData[0]) {
           this._shopReportDataService._curTime = this.summaryCashData[0]['Date'].slice(-5)
        }
      }
      else if (this._shopReportDataService._optSelect === 'segment' || this._shopReportDataService._optSelect === 'shop') {
        this.fSummaryData.forEach(function (value) {
          if (value) {
            _sumf += value['amount'] ? value['amount'] : 0;
            _sumArtf += value['cntarticul'] ? value['cntarticul'] : 0;
            _sumClt += value['cntpurchase'] ? value['cntpurchase'] : 0;
            if (!value['shopNumb']) {
              value['shopNumb'] = value['Shop']
            }
          }
        });
        this.sumTo = _sumf / 100;
        this.sumArt = _sumArtf;
        this.sumClt = _sumClt;
        if (this.fSummaryData[0]) {
          if (this.fSummaryData[0]['Date']) {
            this._shopReportDataService._curTime = this.fSummaryData[0]['Date'].slice(-5)
          }
          else {
            this._shopReportDataService._curTime = this.date.getHours() + ':' + this.date.getMinutes()
          }
        }
      }
    // }
    // this.sortByValues('plan_execution_for_today');
    this.rbs.finalScreen();
    this.load = false;
  }
   sortByValues (value) {
    if (value === 'olapCode' && this._shopReportDataService._optSelect !== 'shop') {
      value = 'shopNumb'
    }
    if (value === 'olapCode' && this._shopReportDataService._optSelect === 'shop') {
      value = 'segmentName'
    }
    if (this.sortValue === value) {
      this.sortCounter = !this.sortCounter;
    }
    else if (value === 'olapCode' || value === 'segmentName') {
      this.sortCounter = true;
    }
    else if ((this.sortValue === 'olapCode' || this.sortValue === 'segmentName')  && this.sortCounter === true) {
      this.sortCounter = !this.sortCounter;
    }
    this.sortValue = value;
    let self = this;
    if (this._shopReportDataService._optSelect === 'all') {
      this.summaryCashData.sort(function (a: object, b: object): number {
        return self.sortShops.call(self, a, b);
      });
    }
    if (this._shopReportDataService._optSelect !== 'all') {
      this.fSummaryData.sort(function (a: object, b: object): number {
        return self.sortShops.call(self, a, b);
      });
    }

  }

  private sortShops(a: Object, b: Object): number {
    let resp: number = 0;
    let self = this;
    let first: number;
    let second: number;
    first = parseFloat(a[self.sortValue]);
    second = parseFloat(b[self.sortValue]);
    first = first ? first : 0;
    second = second ? second : 0;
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

  todayModeIsChanged (mode) {
    this.checkIfShopsList()
  }
  // planChartIsChanged() {
  //   PlanExecutionChartComponent
  // }

  showTooltip(event, title) {
    if (this.tooltip.timer) {
      clearTimeout(this.tooltip.timer);
    }
    this.tooltip.title = title;
    this.tooltip.posLeft = event.pageX + 'px';
    this.tooltip.posTop = event.pageY + 'px';
    this.tooltip.opacity = 1;
    this.tooltip.timer = setTimeout(() => this.tooltip.opacity = 0, 3000);
  }

  private ngOnDestroy(): void {
    this.alive = false;
  }

}
