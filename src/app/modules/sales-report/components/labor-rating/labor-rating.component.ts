import { Component, ViewChild, OnInit } from '@angular/core';
import { SalesReportDataService } from '../../services/sales-report-data.service';
import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';
import { ConfigService } from '../../../shared/services/config.service';
// import { UserSegmentsService } from '../../../shared/services/user-segments.service';
import { SaleReportService } from '../../services/sales-report.service';
import { SystemMessageService } from '../../../shared/services/system-message.service';
import { GetLaborDataService } from '../../services/get-labor-data.service';
import { RequestBlockScreenService } from '../../../shared/services/request-block-screen.service';
import { ViewEncapsulation } from '@angular/core';
import {values} from "d3";
import {BROWSER_SANITIZATION_PROVIDERS} from "@angular/platform-browser/src/browser";
declare let d3: any;

@Component({
  selector: 'app-labor-rating',
  templateUrl: './labor-rating.component.html',
  styleUrls: ['./labor-rating.component.css'],
  encapsulation: ViewEncapsulation.None
})
export class LaborRatingComponent implements OnInit {
  @ViewChild(RequestBlockScreenComponent)
   rbs: RequestBlockScreenComponent;

  private arrIndexSeg: number;
  private arrIndexLab: number;
  public laborHrs: number;
  public laborAmount: any;
  public _mainstreamCode: string;
  public _dateToLab: any;
  private laborD: number;
  public _summaArtic: any;
  public dateSelector: any;
  private _params: Object;
  data: Array<Object>;
  private dataValue: Array<Object>;
  options: any;
  public load: boolean;
  private alive: boolean = true;
  public mainstream: any;
  public laborChart: boolean = false;
  public collectedHrs: number;
  public collectedArt: number;
  private leftDateToAdd: any;
  private rightDateToAdd: any;
  private topValToAdd: number;
  private _allMainstreamCounter: number;
  private _articPerMainstream: number;
  private _hrsPerMainstream: number;

  constructor(private _saleReportDataService: SalesReportDataService,
              private _configService: ConfigService,
              // private _userSegmentsService: UserSegmentsService,
              private _salesReportService: SaleReportService,
              private _systemMesService: SystemMessageService,
              private _getLaborDataService: GetLaborDataService,
              private _requestBlockScreenService: RequestBlockScreenService

  ) { }

  ngOnInit() {
    this.prepareLabor();
  }

  prepareLabor() {
    this.load = true;
    this.arrIndexSeg = 0;
    this.arrIndexLab = 0;
    this.laborHrs = 0;
    this.laborAmount = 0;
    this.collectedArt = 0;
    this.collectedHrs = 0;
    this.topValToAdd = 0;
    this._allMainstreamCounter = 0;
    this._articPerMainstream = 0;
    this._hrsPerMainstream = 0;
    if (!this._saleReportDataService.chosenMainstream) {
      this._systemMesService.systemErrorMessage = 'Вкладка будет доступна после обновления 1с hms';
      return;
    }
    else {
      this._mainstreamCode = this._saleReportDataService.chosenMainstream['streamCode'];
      this.mainstream = this._saleReportDataService.chosenMainstream['streamName']
      // this._mainstreamCode = '00008';
    }
    const date = new Date;
    let yesterday = new Date;
    yesterday.setDate(date.getDate() -1);
    let firstDayOfYest = new Date(yesterday.getFullYear() + '-' + (yesterday.getMonth() + 1) + '-01');
    this.laborD = yesterday.getDate() - firstDayOfYest.getDate() + 1;
    // console.log(this.laborD);
    // this.laborD = 10;
    this._dateToLab = this._saleReportDataService._dateTo;
    this._summaArtic = 0;
    this.dataValue = [];
    // this._mode = this._saleReportDataService._mode;
    this.dateSelector = this._saleReportDataService._dateSelector;
    this.rbs.setDownloadScreen();
    if (this._saleReportDataService._dateSelector === 'yesterday') {
          this._requestBlockScreenService.maxCounter = this._saleReportDataService.segmentsAvailable.length;
        }
        else {
          this._requestBlockScreenService.maxCounter = this.laborD * this._saleReportDataService.segmentsAvailable.length
        }
    this.getSaleReportData();
  }

  getSaleReportData() {
    if (this.arrIndexLab === this.laborD) {
      this.setChartOptions();
      }
      else {
        this._params = {
            dateFrom: this._dateToLab,
            dateTo: this._dateToLab,
            olapCode: this._configService.config['shop']['olapCode'],
            segment_code: this._saleReportDataService.segmentsAvailable[this.arrIndexSeg]['wareCode'],
            dateComp: this._saleReportDataService.ddLfl
          };
        this._salesReportService.getData(this._params)
          .takeWhile(() => this.alive)
          .subscribe(
        (res: any) => {
          if (!this._systemMesService.isError(res)) {
            this._summaArtic += parseInt(res['data'][0]['quantity']);
            this._articPerMainstream += this._summaArtic;
            this._requestBlockScreenService.counter ++;
            this.arrIndexSeg = this.arrIndexSeg + 1;
            if (this.arrIndexSeg < this._saleReportDataService.segmentsAvailable.length) {
              this.getSaleReportData();
            }
            else {
              this._summaArtic = parseInt(this._summaArtic.toFixed(0));
              this.getLaborData();
            }
          }
        },
        (err: any) => {
          this._systemMesService.systemErrorMessage = err;
          this.rbs.finalScreen();
        }
      );
    }
  }

  getLaborData () {
    // console.log(this._saleReportDataService.chosenMainstream);
      this._getLaborDataService.getLaborData(this._mainstreamCode, this._dateToLab)
        .takeWhile(() => this.alive)
        .subscribe(
        (resp: any) => {
          if (!resp.error) {
            this.laborHrs = parseInt(resp.sumTime);
            if (this._saleReportDataService._dateSelector === 'yesterday') {
              // this.arrIndexLab = this.laborD;
              // this._summaArtic = this._saleReportDataService._sumArt;
              this.laborAmount = (this._summaArtic / this.laborHrs).toFixed(2);
              this.rbs.finalScreen();
              this.load = false;
              return;
            }
            else {
              this.collectedHrs += this.laborHrs;
              this.collectedArt += parseInt(this._summaArtic);
              this.laborAmount = (this._summaArtic / this.laborHrs).toFixed(2);
              this.dataValue.unshift({
                'x': Date.parse(this._dateToLab),
                'y': parseFloat(this.laborAmount)
              });
              this._dateToLab = this.makeYesterday(this._dateToLab);
              this.arrIndexSeg = 0;
              this._summaArtic = 0;
              this.laborHrs = 0;
              this._requestBlockScreenService.counter ++;
              this.arrIndexLab = this.arrIndexLab + 1;
              this.getSaleReportData();
            }
          }
          else {
            this._systemMesService.systemErrorMessage = resp.mes;
            this.rbs.finalScreen();
          }
        },
          (err: any) => {
            this._systemMesService.systemErrorMessage = 'Нет данных в 1с';
            this.rbs.finalScreen();
          }
      );
  }

  private makeYesterday(day): string {
    let new_date: any;
    new_date = new Date(day);
    new_date.setDate(new_date.getDate() - 1);
    new_date = new_date.getFullYear() + '-' + ('0' + (new_date.getMonth() + 1)).slice(-2) +
      '-' + ('0' + new_date.getDate()).slice(-2);
    return new_date
  }

  setChartOptions() {
    this.data = [{
      'key': 'Трудозатраты за месяц по сегменту: ' + this._mainstreamCode,
      'color': '#00bc8c',
      'values': this.dataValue
    }];
    let date = new Date (this.dataValue[0]['x']);
    this.leftDateToAdd = date.setDate(date.getDate() - 1);
    date = new Date (this.dataValue[this.dataValue.length - 1]['x']);
    this.rightDateToAdd = date.setDate(date.getDate() + 1);
    let self = this;
    this.dataValue.forEach(function (value) {
      if (self.topValToAdd < value['y'])
      self.topValToAdd = value['y']
    });
    this.load = false;
    this.rbs.finalScreen();
    this.options = {
      chart: {
        type: 'lineChart',
        height: window.outerHeight * 0.5,
        margin: {
          left: 30,
          right: 10,
          bottom: 20,
          top: 20,
        },
        lines: {
          forceX: [this.leftDateToAdd, this.rightDateToAdd],
          forceY: [0, this.topValToAdd + 5]
          // forceY: [0]
        },

        x: function(p){
              return p.x;
            },
        y: function(p){
          return p.y;
        },
         // useInteractiveGuideline: true,
         // barColor: function (d: any) {
         //  let dateX = new Date(d.x);
         //  let dayX = dateX.getDay();
         //  if (dayX === 0 || dayX === 6) {
         //    return '#00a379'
         //  }
         //  else {
         //    return 'grey'
         //  }
         // },
        showValues: true,
        showControls: false,
        showLegend: false,
        duration: 500,
        xAxis: {
          tickFormat: function (d) {
                let dateX = d3.time.format('%x')(new Date(d)).split('/')[1] + '.' + d3.time.format('%x')(new Date(d)).split('/')[0] ;
                return dateX;
              },
           showMaxMin: false,
          // ticks: function (d) {
          //   debugger
          // }
          ticks: 2
        },
        yAxis: {
          tickFormat: function (d) {
                return d;
                },
          showMaxMin: false,
        },
        interactive: true,
        tooltips: true,
        tooltip: {
          contentGenerator: function (key) {
            let dateTT = new Date (key['value']);
            let dateTTSt = ('0' + dateTT.getDate()).slice(-2) + '.' + ('0' + (dateTT.getMonth() + 1)).slice(-2);
             return 'Дата: ' + dateTTSt + '<br>' +
                'Продуктивность: ' + '<b>' + key['series'][0]['value'] + '</b>';
          }
        }
      }
    }
  }
  public changeLaborView(view) {
    if (view === 'chart') {
      this.laborChart = true
    } else if (view === 'list') {
      this.laborChart = false
    }
  }

  public ngOnDestroy(): void {
    this.alive = false;
    try {
        document.getElementsByClassName('nvtooltip xy-tooltip')[0].remove();
    } catch (e) {}
  }
}
