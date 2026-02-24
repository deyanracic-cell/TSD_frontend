import {Component, ViewChild, OnInit } from '@angular/core';
import { UserSegmentsService } from '../../../shared/services/user-segments.service';
import { ConfigService } from '../../../shared/services/config.service';
import { SaleReportService } from '../../services/sales-report.service';
import { SystemMessageService } from '../../../shared/services/system-message.service';
import { ActivatedRoute, Router } from '@angular/router';
import { SalesReportDataService } from '../../services/sales-report-data.service';
import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';
import { RequestBlockScreenService } from '../../../shared/services/request-block-screen.service';
import { GetTotalShopReportService } from '../../../shared/services/get-total-shop-report.service';
import { GetSegmentsByMainstreamService } from '../../services/get-segments-by-mainstream.service';


@Component({
  selector: 'app-sales-report-period',
  templateUrl: './sales-report-period.component.html',
  styleUrls: ['./sales-report-period.component.css']
})
export class SalesReportPeriodComponent implements OnInit {
  @ViewChild(RequestBlockScreenComponent)
   rbs: RequestBlockScreenComponent;


  private _dateFrom: any;
  private _dateTo: any;
  public dateSelector: string;
  public load: boolean;
  public segmentData: Array<any>;
  public _wareCode: Array<any>;
  public _olapCode: number;
  public summaryData: Array<any>;
  public currentYear: any;
  public previouseYear: any;
  public _summa: any;
  public _summaClnts: any;
  public _summaTOPrc: any;
  public _summaTOFct: any;
  public _summaArtic: any;
  public _summaArticPrc: any;
  public _summaArticFct: any;
  public _summaClntsPrc: any;
  public _summaClntsFct: any;
  public _params: Object;
  private totParams: Object;
  public _mode: any;
  public _date: any;
  public yesterday: any;
  // private dateComp: string;
  public sortValue: string;
  // private exSortValue: string;
  private alive: boolean = true;
  public sortCounter: boolean;
  public sortTable: string;
  public tooltip: any = {
    title: '',
    opacity: 0,
    posLeft: 0,
    posTop: 0,
    timer: false
  };
  public sumPlan: number;
  public sumArt: number;
  public totData: any;
  public penetrationTooltip: Object;
  public tooltipTitle: string;

  constructor(private _userSegmentsService: UserSegmentsService,
              private _configService: ConfigService,
              private _salesReportService: SaleReportService,
              public _systemMesService: SystemMessageService,
              private route: ActivatedRoute,
              public _saleReportDataService: SalesReportDataService,
              private router: Router,
              private _requestBlockScreenService: RequestBlockScreenService,
              private _getTotalShopReport: GetTotalShopReportService,
              private _getSegmentsByMainstream: GetSegmentsByMainstreamService

  ) { }

  ngOnInit() {
    this.tooltipTitle = 'My first tooltip';
    this.penetrationTooltip = {
      'text': '',
      'active': false,
      'topPos': 0,
      'leftPos': 0,
      opacity: 0
    };
    if (!this._saleReportDataService.chosenMainstream) {
      this.router.navigate(['mainstream'], {relativeTo: this.route.parent})
    } else {
      this.load = true;
      this.sortCounter = true;
      this._saleReportDataService.setSourceDin(false);
      this._userSegmentsService.dataRecieved
        .takeWhile(() => this.alive)
        .subscribe(
          (res: any) => {
            if (res === true) {
              this.setCurDate();
            }
          });
      this._configService.dataRecieved
        .takeWhile(() => this.alive)
        .subscribe(
          (res: any) => {
            if (res === true) {
              this.setCurDate();
            }
          }
        );
      this.route.queryParams
        .takeWhile(() => this.alive)
        .subscribe(
          params => {
            this.dateSelector = params.mode || 'yesterday';
            this.setCurDate();
          });
      this.segmentData = this._saleReportDataService.segmentsAvailable || [];
      this._saleReportDataService.mod = this._saleReportDataService.mod || 'ТО';
    }

  }
  // Настройка свайпов (сдвигов) экрана
  swipe(currentIndex: number, action) {
    if (this._saleReportDataService.mod === 'Проникновение') {
      if (action === 'swipeleft') {
        this._saleReportDataService.mod = 'Клиенты';
      }
    }
    else {
      if (this._saleReportDataService.mod === 'Клиенты') {
        if (action === 'swipeleft') {
          this._saleReportDataService.mod = 'ТО';
        }
        else {
          this._saleReportDataService.mod = 'Проникновение';
        }
      }
      else {
        if (this._saleReportDataService.mod === 'ТО') {
          if (action === 'swipeleft') {
            this._saleReportDataService.mod = 'Артикулы';
          }
          else {
            this._saleReportDataService.mod = 'Клиенты';
          }
        }
        else {
          if (this._saleReportDataService.mod === 'Артикулы') {
            if (action === 'swipeleft') {
             this._saleReportDataService.mod = 'Маржа';
            }
            else {
              this._saleReportDataService.mod = 'ТО';
            }
          }
          else {
            if (this._saleReportDataService.mod === 'Маржа') {
              if (action === 'swipeleft') {
                this._saleReportDataService.mod = 'Трудозатраты';
              }
              else {
                this._saleReportDataService.mod = 'Артикулы';
              }
            }
            else {
              if (this._saleReportDataService.mod === 'Трудозатраты') {
                if (action === 'swiperight') {
                 this._saleReportDataService.mod = 'Маржа';
                }
              }
            }
          }
        }
      }
    }
    this.sortCounter = true;
    this.sortByValues('DDLFL');
  }



  public createReport() {
      this.load = true;
      // this.segmentData = this._userSegmentsService.segments;
      this._saleReportDataService.setSegment(this.segmentData);
      this._wareCode = [];
      for (let i = 0; i < this.segmentData.length; i++ ) {
        this._wareCode.push(this.segmentData[i]['wareCode']);
      }
      this._olapCode = this._configService.config['shop']['olapCode'];
      this._saleReportDataService.shopName = this._configService.config['shop']['name'].slice(-2);
      this.summaryData = [];
      this.rbs.setDownloadScreen();
      this._requestBlockScreenService.maxCounter = this._saleReportDataService._segmentData.length;
      this._requestBlockScreenService.counter = 0;
      this.prepareParams();
  }

  public prepareParams(): void {
    if (this._requestBlockScreenService.counter === this.segmentData.length) {
      // Рассчет фактических значений, процентов от прошлого года
      let sum: number = 0;
      let sumClnt: number = 0;
      let sumToBfr: number = 0;
      let sumToFct: number = 0;
      let sumArt: number = 0;
      let sumArtBfr: number = 0;
      let sumArtFct: number = 0;
      let sumClntBfr: number = 0;
      // let sumClntFct: number = 0;
      let self = this;
      this.sumPlan = 0;
      this.sumArt = 0;
      this.summaryData.forEach(function (item: any) {
        // item['summa_prog'] = ite m['summa_prog'] ? item['summa_prog'] : 0;
        sum += item.summa;
        sumClnt += item.customer;
        sumToBfr += item.summa / (item.summa_prog / 100 + 1) ? item.summa / (item.summa_prog / 100 + 1) : 0;
        sumToFct += ((item.summa * 100) / item.summa_plan) ? ((item.summa * 100) / item.summa_plan) : 0;
        sumArt += item['quantity'];
        sumArtBfr += item['quantity'] / (item.quantity_prog / 100 + 1) ? item['quantity'] / (item.quantity_prog / 100 + 1) : 0;
        sumArtFct += ((item['quantity'] * 100) / item.quantity_plan) ? ((item['quantity'] * 100) / item.quantity_plan) : 0 ;
        sumClntBfr += item.customer / (item.customer_prog / 100 + 1) ? item.customer / (item.customer_prog / 100 + 1) : 0;
        if (item.summa && item.summa_plan ) {
          item['planSum'] = (item.summa * 100 / item.summa_plan) ? (item.summa * 100 / item.summa_plan) : 0;
        } else {
          item['planSum'] = 0
        }
        if (item['quantity'] && item['quantity_plan']) {
           item['planArt'] = (item['quantity'] * 100 / item['quantity_plan']) ? (item['quantity'] * 100 / item['quantity_plan']) : 0;
        } else {
          item['planArt'] = 0
        }
        // debugger;
        self.sumPlan += item['planSum'];
        self.sumArt += item['planArt'];
        item['customer_part_plan_fact'] = (item['customer_part'] - item['customer_part_plan']) || 0;
        item['margin_plan_fact'] = (item['margin'] - item['gross_margin_plan']) || 0;
        item['penetration_this_previous_year'] = item['customer_part'] - item['customer_part_2'];

        // item['clntsPlan'] = (item.customer * 100 / item.customer_part) ? (item.customer * 100 / item.customer_part) : 0;
        // item['']
        // sumClntFct += (item.customer * 100 / item.customer_plan) ? (item.customer * 100 / item.customer_plan) : 0;
      });
      this._summa = sum;
      this._summaClnts = sumClnt;
      this._summaTOPrc = (sum - sumToBfr) / sumToBfr * 100;
      this._summaTOFct = (sum / sumToFct) * 100;
      this._summaArtic = sumArt;
      this._saleReportDataService.setSumArt(this._summaArtic);
      this._summaArticPrc = (sumArt - sumArtBfr) / sumArtBfr * 100;
      this._summaArticFct = (sumArt / sumArtFct) * 100;
      this._summaClntsPrc = (sumClnt - sumClntBfr) / sumClntBfr * 100;
      // this._summaClntsFct = (sumClnt / sumClntFct) * 100;
      // this.sortValue = 'segmentname';
      // this.sortTable = 'first';
      // let self = this;
      // this.summaryData.sort(function(a: Object, b: Object): number{
      //   return self.sortFunction.call(self, a, b);
      // });
      this.sortCounter = true;
      this.sortByValues('DDLFL');
      this.getTotalShopData();
    }
    else {
      this._params = {
          dateFrom: this._dateFrom,
          dateTo: this._dateTo,
          olapCode: this._olapCode,
          segment_code: this.segmentData[this._requestBlockScreenService.counter]['wareCode'],
          // dateComp: this.dateComp
          dateComp: this._saleReportDataService.ddLfl
        };
      this._salesReportService.getData(this._params)
          .takeWhile(() => this.alive)
          .subscribe(
          (res: any) => {
            if (!this._systemMesService.isError(res)) {
              this.summaryData[this._requestBlockScreenService.counter] = res.data[0];
              this.summaryData[this._requestBlockScreenService.counter]['segmentname'] = this.segmentData[this._requestBlockScreenService.counter]['segmentName'];
              this.summaryData[this._requestBlockScreenService.counter]['segment_code'] = this.segmentData[this._requestBlockScreenService.counter]['wareCode'];
              this._requestBlockScreenService.counter = this._requestBlockScreenService.counter + 1;
              this.prepareParams();
            }
          },
          (err: any) => {
            this.rbs.finalScreen();
            this._systemMesService.systemErrorMessage = err
          }
        );
      }
  }

  private getTotalShopData () {
    this.totParams = {
      olapCode: this._olapCode,
      dateFrom: this._dateFrom,
      dateTo: this._dateTo,
      dateComp: this._saleReportDataService.ddLfl
    };
    this._getTotalShopReport.getTotalShopReport(this.totParams)
      .subscribe(
        (res: any) => {
        this.totData = res.data[0];
        this.totData['planSum'] = (this.totData['summa'] * 100 / this.totData['summa_plan']) ?
          (this.totData['summa'] * 100 / this.totData['summa_plan']) : 0;
        this.totData['summaPrcFct'] =  ((this.totData['summa'] / this.totData['planSum']) * 100) ?
          ((this.totData['summa'] / this.totData['planSum']) * 100) : 0;
        this.totData['sumToBfr'] = this.totData['summa'] / (this.totData['summa_prog'] / 100 + 1);
        this.totData['sumToBfrPrc'] = (this.totData['summa'] - this.totData['sumToBfr']) / this.totData['sumToBfr'] * 100;
        this.totData['planArt'] = (this.totData['quantity'] * 100 / this.totData['quantity_plan']) ?
          (this.totData['quantity'] * 100 / this.totData['quantity_plan']) : 0;
        this.totData['summaArtPrcFct'] =  ((this.totData['quantity'] / this.totData['planArt']) * 100) ?
          ((this.totData['quantity'] / this.totData['planArt']) * 100) : 0;
        this.totData['sumArtBfr'] = this.totData['quantity'] / (this.totData['quantity_prog'] / 100 + 1);
        this.totData['sumArtBfrPrc'] = (this.totData['quantity'] - this.totData['sumArtBfr']) / this.totData['sumArtBfr'] * 100;
        this.load = false;
        this.rbs.finalScreen();
        return;
      },
      (err: any) => {
          this._systemMesService.systemErrorMessage = err;
          this.load = false;
          this.rbs.finalScreen();
      });
  }
  public setCurDate() {
    if (this._userSegmentsService.dataIsRecieved === true && this._configService.dataIsRecieved === true) {
      this._date = new Date;
      this.yesterday = new Date;
      this.yesterday.setDate(this._date.getDate() - 1);
      this.currentYear = this._date.getFullYear().toString().substring(2);
      this.previouseYear = this.currentYear - 1;
      this._dateTo = this.yesterday.getFullYear() + '-' + ('0' + (this.yesterday.getMonth() + 1)).slice(-2) +
        '-' + ('0' + this.yesterday.getDate()).slice(-2);
      this._saleReportDataService.setDateTo(this._dateTo);
      if (this.dateSelector === 'month') {
        this._saleReportDataService.setDateSelector('month');
        // this.dateComp = 'DD';
        this._saleReportDataService.ddLfl = 'DD';
        if (this._date.getDate() === 1) {
          this._dateFrom = this._date.getFullYear() + '-' + ('0' + this._date.getMonth()).slice(-2) +
            '-' + ('0' + this._date.getDate()).slice(-2);
        }
        else {
          this._date.setDate(1);
          this._dateFrom = this._date.getFullYear() + '-' + ('0' + (this._date.getMonth() + 1)).slice(-2) +
            '-' + ('0' + this._date.getDate()).slice(-2);
        }
        this._saleReportDataService.setDateFrom(this._dateFrom);
      }
      if (this.dateSelector === 'yesterday') {
        this._saleReportDataService.setDateSelector('yesterday');
        // this.dateComp = 'LFL';
        this._saleReportDataService.ddLfl = 'LFL';
        this._dateFrom = this._dateTo;
      }
      // this._saleReportDataService.ddLfl = this.dateComp;
      // this._saleReportDataService.setDateComp(this._saleReportDataService.ddLfl = 'DD');debugger;
      // this.createReport();
      this.getSegmentsByChosenMainstream();
    }
  }

  private getSegmentsByChosenMainstream() {
    this._getSegmentsByMainstream.get(this._saleReportDataService.chosenMainstream['streamCode'])
      .subscribe(
        (res: any) => {
          if (!res.data || res.data.length === 0) {
            this._systemMesService.systemErrorMessage = 'По данному направлению нет сегментов, выберите другое';
            this.router.navigate(['mainstream'], {relativeTo: this.route.parent})
          } else {
            this.segmentData = res['data'];
            this._saleReportDataService.segmentsAvailable = this.segmentData;
            this.createReport();
          }
      });
  }
  public chooseMainstream() {
    this.router.navigate(['mainstream'], {relativeTo: this.route.parent})
  }

  public getSegmentRating(segment) {
    // Подключение графика рейтинга за вчера
    this._saleReportDataService.setSourceDin(false);
    this.router.navigate(['segmentrating'], { queryParams: { dateFrom: this._dateFrom, dateTo: this._dateTo, segment_code: segment },
      relativeTo: this.route.parent }  );
  }

  public getSegmentDinamics(segment) {
    // Подключение графика Динамики за месяц
    this._saleReportDataService.setCompCheck('Days');
    this.router.navigate(['segmentdinamics'], { queryParams: { segment_code: segment }, relativeTo: this.route.parent }  );
  }

  public modeIsChanged(mode) {
    this.sortCounter = true;
    this._saleReportDataService.mod = mode;
    this.sortByValues('DDLFL')
  }

  public switchToLabor() {
    // Переключение на рассчет трудозатра
    this._saleReportDataService.mod = 'Трудозатраты';
  }

  sortByValues (value) {
    if (value === 'segment') {
        this.sortValue = 'segmentname';
        this.sortTable = 'first'
      }
    else {
      if (this._saleReportDataService.mod === 'ТО') {
          if (value === 'ТО') {
            this.sortValue = 'summa';
            this.sortTable = 'second'
          }
          else if (value === 'Fact') {
            this.sortValue = 'summa_plan';
            this.sortTable = 'third'
          }
          else if (value === 'DDLFL') {
            this.sortValue = 'summa_prog';
            this.sortTable = 'fourth'
          }
          else if (value === 'Plan') {
            this.sortValue = 'planSum';
            this.sortTable = 'plan'
          }
      }
      else if (this._saleReportDataService.mod === 'Проникновение') {
          if (value === 'Проникновение') {
            this.sortValue = 'customer_part';
            this.sortTable = 'second'
          }
          else if (value === 'Fact') {
            this.sortTable = 'third';
            this.sortValue = 'customer_part_plan_fact'
          }
          else if (value === 'DDLFL') {
            // this.sortValue = 'customer_part_prog';
            this.sortValue = 'penetration_this_previous_year';
            this.sortTable = 'fourth'

          } else if (value === 'Plan') {
            this.sortValue = 'customer_part_plan_fact';
            this.sortTable = 'plan'
          }
      }
      else if (this._saleReportDataService.mod === 'Клиенты') {
          if (value === 'Клиенты') {
            this.sortValue = 'customer';
            this.sortTable = 'second'
          }
          else if (value === 'Fact') {
            this.sortValue = 'customer_plan';
            this.sortTable = 'third'
          }
          else if (value === 'DDLFL') {
            this.sortValue = 'customer_prog';
            this.sortTable = 'fourth'
          }
      }
      else if (this._saleReportDataService.mod === 'Артикулы') {
          if (value === 'Артикулы') {
            this.sortValue = 'quantity';
            this.sortTable = 'second'
          }
          else if (value === 'Fact') {
            this.sortValue = 'quantity_plan';
            this.sortTable = 'third'
          }
          else if (value === 'DDLFL') {
            this.sortValue = 'quantity_prog';
            this.sortTable = 'fourth'
          }
          else if (value === 'Plan') {
            this.sortValue = 'planArt';
            this.sortTable = 'plan'
          }
      }
      else if (this._saleReportDataService.mod === 'Маржа') {
          if (value === 'Маржа') {
            this.sortValue = 'margin';
            this.sortTable = 'second'
          }
          else if (value === 'DDLFL') {
            this.sortValue = 'margin_prog';
            this.sortTable = 'fourth'

          } else if (value === 'Plan') {
            this.sortValue = 'gross_margin_plan';
            this.sortTable = 'plan'
          } else if (value === 'Fact') {
            this.sortTable = 'third';
            this.sortValue = 'margin_plan_fact';
          }
      }
    }
    this.sortCounter = !this.sortCounter;
    let self = this;
    this.summaryData.sort(function (a: object, b: object): number {
      return self.sortFunction.call(self, a, b)
    });
  }


  private sortFunction(a: Object, b: Object): number {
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

  public showProgressionTooltip(): string {
    let text = null;
     if (this.dateSelector == 'month') {
       text = 'Проникновение = %Прон 20' + this.currentYear + ' - %Прон 20' + this.previouseYear
     }
     return text
  }

  // public showProgressionTooltip(event, del) {
  //   if (!del) {
  //     if (this.dateSelector == 'month') {
  //       if (this.penetrationTooltip['timer']) {
  //         clearTimeout(this.penetrationTooltip['timer'])
  //       }
  //       this.penetrationTooltip = {
  //         opacity: 1,
  //         leftPos: event['pageX'] / 2 + 'px',
  //         topPos: event['pageY'] - 20 + 'px',
  //         text: 'Проникновение = Прон 20' + this.currentYear + ' - % Прон 20' + this.previouseYear,
  //       };
  //       this.penetrationTooltip['timer'] = setTimeout(() => this.penetrationTooltip['opacity'] = 0, 3000)
  //     }
  //   } else {
  //     this.penetrationTooltip['opacity'] = 0
  //   }
  //
  //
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

