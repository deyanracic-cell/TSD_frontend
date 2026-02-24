import {Component, ViewChild, OnInit, Input, ViewEncapsulation} from '@angular/core';
import { ActivatedRoute, Router} from '@angular/router';

import { SystemMessageService } from '../../../shared/services/system-message.service';
import { ConfigService } from '../../../shared/services/config.service';
import { UserSegmentsService } from '../../../shared/services/user-segments.service';
import { SalesReportDataService } from '../../services/sales-report-data.service';
import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';
import { SegmentRatingService } from '../../services/segment-rating.service';

declare let d3: any;

@Component({
  selector: 'app-segment-rating',
  templateUrl: './segment-rating.component.html',
  styleUrls: ['./segment-rating.component.css'],
  encapsulation: ViewEncapsulation.None
})
export class SegmentRatingComponent implements OnInit {
  @ViewChild(RequestBlockScreenComponent)
   rbs: RequestBlockScreenComponent;
  // @Input()
  // chosenDiv() {
  //   console.log('insideSegm');
  //   this.showByDivision()
  // };

  public params: Object;
  public segmentName: string;
  public segmentCode: any;
  data: Array<Object>;
  _data: Array<any>;
  options: any;
  public _maxcnt: any;
  private _date: any;
  public key: string;
  public dateSelector: string;
  public dateFromP: any;
  public dateToP: any;
  private chartCompleteVals: Array<any>;

  constructor(private route: ActivatedRoute,
              public _systemMesService: SystemMessageService,
              private _configService: ConfigService,
              private _userSegmentsService: UserSegmentsService,
              private _salesReportDataService: SalesReportDataService,
              private router: Router,
              private _salesReportService: SegmentRatingService,
  ) {
  }

  ngOnInit() {
    this._maxcnt = 1;
    this.route.queryParams.subscribe(
      params => {
        this._salesReportDataService.setMode('Проникновение');
        this._salesReportDataService.setDateSelector('yesterday');
        if (params['dateTo']) {
          this.params = {
            dateFrom: '',
            dateTo: params['dateTo'],
            segment_code: params['segment_code']
          };
          this._userSegmentsService.dataRecieved.subscribe(
            (res: any) => {
              if (res === true) {
                this.getSegmentRating(this.params);
              }
            });
          this._configService.dataRecieved.subscribe(
            (res: any) => {
              if (res === true) {
                this.getSegmentRating(this.params);
              }
            }
          );
        }
      });
    if (this._salesReportDataService._sourceDin == true) {
      this._salesReportDataService.setMode('Проникновение');
      this._salesReportDataService.setDateSelector('month');
      const paramsD = {
        dateFrom: this._salesReportDataService._dateFrom,
        dateTo: this._salesReportDataService._dateTo,
        segment_code: this._salesReportDataService._segCode
      };
      this.getSegmentRating(paramsD);
    }
    else {
      this._salesReportDataService.setSourceDin(false);
      this._salesReportDataService.setMode('Проникновение');
      this._salesReportDataService.setDateSelector('yesterday');
      this.getSegmentRating(this.params);
    }
  }

  public getSegmentRating(params) {
    if (this._userSegmentsService.dataIsRecieved === true && this._configService.dataIsRecieved === true) {
      if (this._salesReportDataService._dateFrom) {
          this.dateFromP = this._salesReportDataService._dateFrom.slice(-2) + '.' + this._salesReportDataService._dateFrom.slice(-5, -3);
          this.dateToP = this._salesReportDataService._dateTo.slice(-2) + '.' + this._salesReportDataService._dateTo.slice(-5, -3);
        }
      this.dateSelector = this._salesReportDataService._dateSelector;
      this.segmentCode = params.segment_code;
      this._date = new Date;
      if (this.dateSelector === 'yesterday') {
        params.dateFrom = params.dateTo
      }
      this.rbs.setDownloadScreen();
      this._salesReportService.getData(params).subscribe(
        (res: any) => {
          let self = this;
          res.data.sort(function (a: Object, b: Object): number {
          return b['customer_part'] - a['customer_part'];
          });
          if (!this._salesReportDataService.myDivision) {
            res.data.forEach(function (val) {
              if (val['shop_code'] === self._configService.config['shop']['olapCode']) {
                self._salesReportDataService.myDivision = val['division']
              }
            });
          }
          this.chartCompleteVals = res['data'];
          this.data = [{
            'key': 'Проникновение',
            'values': res.data
          }];
      },
      (err: any) => this._systemMesService.systemErrorMessage = err);
      this.segmentName = this._userSegmentsService.getSegmentByWareCode(this.segmentCode).segmentName;
    };
    this.getChartOPtions();
  }

  private getChartOPtions() {
    let self: any = this;
    this.options = {
      chart: {
        type: 'multiBarHorizontalChart',
        height: window.outerHeight * 0.8,
        margin:{
          left: 40,
          right: 10,
          bottom: 20,
          top: 20,
        },
        barColor: function (d: any) {
          return d['shop_code'] == self._configService.config['shop']['olapCode'] ? '#00a379' : 'grey';
        },
        x: function (d) {
          return d['shop_name'].split(' ')[0];
        },
        y: function (d) {
          return d['customer_part'];
        },
        showValues: true,
        showControls: false,
        showLegend: false,
        duration: 500,
        xAxis: {
          showMaxMin: false
        },
        yAxis: {
          tickFormat: function (d) {
            return d3.format(',.2f')(d);
          },
          showMaxMin: false,
        },
        interactive: false,
        tooltips: true,
        tooltip: {
          contentGenerator: function (key) {
            return '<u>' + key['data']['shop_name'] + '</u>' + '<br>' +
              'Место: ' + (key['index'] + 1) + '<br>' +
              key['data']['key'] + ': <b>' + key['data']['customer_part'].toFixed(4) + '</b>';
          }
        }
      }
    };
    this.rbs.finalScreen();
  }
   public returnButton() {
    this.router.navigate(['period'], { queryParams: {mode: this._salesReportDataService._dateSelector }, relativeTo: this.route.parent } );
   }

   public showByDivision(): void {
    if (!this._salesReportDataService._showByDiv) {
      this._salesReportDataService._showByDiv = true;
      let self = this;
      this.data[0]['values'] = this.data[0]['values'].filter(function (a: Object) {
        if (a['division'] !== self._salesReportDataService.myDivision) {
          return false
        } else {
          return true
        }
      });
    } else {
      this._salesReportDataService._showByDiv = false;
      this.data[0]['values'] = this.chartCompleteVals;
    }
    this.getChartOPtions();
   }

  public ngOnDestroy(): void {
    try {
        document.getElementsByClassName('nvtooltip xy-tooltip')[0].remove();
    } catch (e) {}
  }
}
