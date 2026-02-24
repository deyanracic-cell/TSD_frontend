import {Component, ViewChild, OnInit} from '@angular/core';
import { ActivatedRoute} from '@angular/router';
import { SystemMessageService } from '../../../shared/services/system-message.service';
import { ConfigService } from '../../../shared/services/config.service';
import { UserSegmentsService } from '../../../shared/services/user-segments.service';
import { SalesReportDataService } from '../../services/sales-report-data.service';
import { SegmentRatingComponent } from '../segment-rating/segment-rating.component'
import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';
import { BottomMenuComponent } from '../bottom-menu/bottom-menu.component';

import { SaleTodayService } from '../../services/sale-today.service';
import { SegmentRatingService } from '../../services/segment-rating.service';
import { RequestBlockScreenService } from '../../../shared/services/request-block-screen.service';

declare let d3: any;

@Component({
  selector: 'app-segment-dinamics',
  templateUrl: './segment-dinamics.component.html',
  styleUrls: ['./segment-dinamics.component.css']
})
export class SegmentDinamicsComponent implements OnInit {

  @ViewChild(SegmentRatingComponent)
    segmentRatingComponent: SegmentRatingComponent;

  @ViewChild(RequestBlockScreenComponent)
   rbs: RequestBlockScreenComponent;

  @ViewChild(BottomMenuComponent)
   botMn: BottomMenuComponent;


  public params: Object;
  public _segmentName: any;
  data: Array<any>;
  _dataMax: Array<any>;
  _dataMy: Array<any>;
  _dataTrend: Array<any>;
  _arrMaxChain: Array<any>;
  _arrMaxMine: Array<any>;
  maximalChain: any = {'customer_part': 0};
  maximalMine: any = {'customer_part': 0};
  options: any;
  public load: boolean;
  public _maxcnt: any;
  public date: any;
  public dateFrom: any;
  private dateFromR: any;
  public dateTo: any;
  public dateFromP: any;
  public dateToR: any;
  public dateToP: any;
  public currentDate: any;
  public yesterdayDate: any;
  public extraDayMin: any;
  public extraDayMax: any;
  private configs: any;
  public key: string;
  private segmentCode: number;
  private alive: boolean = true;
  public _chosenDiv: boolean = false;

  constructor(private route: ActivatedRoute,
              public _systemMesService: SystemMessageService,
              private _configService: ConfigService,
              private _userSegmentsService: UserSegmentsService,
              private _salesReportDataService: SalesReportDataService,
              private _salesReportService: SegmentRatingService,
              private _saleTodayService: SaleTodayService,
              private _bottomMenuComp: BottomMenuComponent,
              private _requestBlockScreenService: RequestBlockScreenService,
  ) {}

  ngOnInit() {
    this._salesReportDataService.setMode('Проникновение');
    this._salesReportDataService.setDateSelector('month');
    this._salesReportDataService.setSourceDin(true);
    if (!this._salesReportDataService._compCheck) {
      this._salesReportDataService.setCompCheck('Days');
    }
    this.load = true;
    this._maxcnt = 1;
    this.route.queryParams
      .takeWhile(() => this.alive)
      .subscribe(
      params => {
        this.segmentCode = params.segment_code;
      });
    this._userSegmentsService.dataRecieved
      .takeWhile(() => this.alive)
      .subscribe(
      (res: any) => {
        if (res === true) {
          this.prepareParams();
        }
  });
    this._configService.dataRecieved
      .takeWhile(() => this.alive)
      .subscribe(
      (res: any) => {
        if (res === true) {
          this.prepareParams();
        }
      }
    );
    this.prepareParams();
  }
    // Настройка свайпов (сдвигов) экрана
   swipe(currentIndex: number, action) {
    if (this._salesReportDataService._compCheck === 'Days') {
      if (action === 'swiperight') {
        this._salesReportDataService.setCompCheck('Weeks');
        this.prepareParams();
      }
    }
    else {
      if (this._salesReportDataService._compCheck === 'Weeks') {
        if (action === 'swiperight') {
          this._bottomMenuComp.segmentMonthRating();
          return;
        }
        else {
          this._salesReportDataService.setCompCheck('Days');
          this.prepareParams();
        }
    }
      if (this._salesReportDataService._compCheck === 'Rating') {
        if (action === 'swipeleft') {
          this._salesReportDataService.setCompCheck('Weeks');
          this.prepareParams();
        }
      }
    }
  }

  public prepareParams() {
     if (this._userSegmentsService.dataIsRecieved === true && this._configService.dataIsRecieved === true) {
       this.rbs.setDownloadScreen();
       this._salesReportDataService.setSegCode(this.segmentCode);
        // for (let i = 0; i < this._userSegmentsService.segments.length; i++ ){
        for (let i = 0; i < this._salesReportDataService.segmentsAvailable.length; i++ ){
          if ( this._salesReportDataService.segmentsAvailable[i]['wareCode'] == this._salesReportDataService._segCode) {
            this._segmentName = this._salesReportDataService.segmentsAvailable[i]['segmentName'];
          }
        }
        this.maximalMine = {
        'customer_part' : 0,
        };
       this.maximalChain = {
         'customer_part': 0,
       };
        this.load = true;

        this._salesReportDataService.setSegCode(this.segmentCode);
        this._dataMy = [];
        this._dataMax = [];
        this._dataTrend = [];
        this._arrMaxChain = [];
        this._arrMaxMine = [];
        this.date = new Date;
        this.currentDate = this.date.getFullYear() + '-' + ('0' + (this.date.getMonth() + 1)).slice(-2) +
          '-' + ('0' + this.date.getDate()).slice(-2);
        this.date.setDate(this.date.getDate() - 1);
        this.yesterdayDate = this.date.getFullYear() + '-' + ('0' + (this.date.getMonth() + 1)).slice(-2) +
          '-' + ('0' + this.date.getDate()).slice(-2);
        if (this._salesReportDataService._compCheck === 'Days'){
          this._requestBlockScreenService.maxCounter = 28;
          this.dateTo = this.date.getFullYear() + '-' + ('0' + (this.date.getMonth() + 1)).slice(-2) +
            '-' + ('0' + this.date.getDate()).slice(-2);
          this.dateFrom = this.dateTo;
          this.dateToP = this.dateTo.slice(-2) + '.' +  this.dateTo.slice(5, 7);
          if (!this._salesReportDataService._dateTo && !this._salesReportDataService._dateFrom) {
              this._salesReportDataService.setDateTo(this.dateTo);
              this.dateToR = new Date();
              this.dateToR.setDate(this.dateToR.getDate() - 1);
              if (this.dateToR.getDate() === 1) {
              this.dateFromR = this.dateTo;
              }
              else {
                this.dateToR.setDate(1);
                this.dateFromR = this.dateToR.getFullYear() + '-' + ('0' + (this.dateToR.getMonth() + 1)).slice(-2) +
                  '-' + ('0' + this.dateToR.getDate()).slice(-2);
              }
              this._salesReportDataService.setDateFrom(this.dateFromR);
          }
          this.getDinamics();
        }
        else if (this._salesReportDataService._compCheck === 'Weeks') {
          this.dateTo = this.date.getFullYear() + '-' + ('0' + (this.date.getMonth() + 1)).slice(-2) +
            '-' + ('0' + this.date.getDate()).slice(-2);
          this.dateToP = this.dateTo.slice(-2) + '.' +  this.dateTo.slice(5, 7);
          this._requestBlockScreenService.maxCounter = 17;
          let weekDay = this.date.getDay();
          if (weekDay === 1) {
            this.dateFrom = this.dateTo;
            this.getDinamics();
          }
          else {
            if (weekDay === 0){
              this.date.setDate(this.date.getDate() - 6);
            }
            else {
              this.date.setDate(this.date.getDate() - this.date.getDay() + 1);
            }
            this.dateFrom = this.date.getFullYear() + '-' + ('0' + (this.date.getMonth() + 1)).slice(-2) +
                '-' + ('0' + this.date.getDate()).slice(-2);
            this.getDinamics();
          }
        }
    }
  }
  public getDinamics() {
    let self: any = this;
    if (this._requestBlockScreenService.counter < this._requestBlockScreenService.maxCounter) {
      this.configs = {
        dateFrom: this.dateFrom,
        dateTo: this.dateTo,
        segment_code: this._salesReportDataService._segCode
      };
      if (this._requestBlockScreenService.counter === 0 && this._salesReportDataService._compCheck === 'Weeks') {
        //
        let dayToWeekEnd: any = new Date(Date.parse(this.dateTo));
        dayToWeekEnd = dayToWeekEnd.getDay();
        if (dayToWeekEnd !== 0) {
          this.dateTo = new Date(this.dateTo);
          this.dateTo.setDate(this.dateTo.getDate() + 7 - dayToWeekEnd);
        }
      }
      this._salesReportService.getData(this.configs)
        .takeWhile(() => this.alive)
        .subscribe((res: any) => {
          for (let i = 0; i < res.data.length; i++) {
            if (res.data[i]['shop_code'] === self._configService.config['shop']['olapCode']) {
              if (this.maximalMine['customer_part'] < res.data[i]['customer_part']) {
                this.maximalMine = {
                  'y': res.data[i]['customer_part'],
                  'customer_part': res.data[i]['customer_part'],
                  'shop_name': res.data[i]['shop_name'],
                  'dateTo': Date.parse(this.dateTo),
                  'dateFrom': Date.parse(this.dateFrom),
                };
              }
              this._dataMy.unshift({
                'x': Date.parse(this.dateTo),
                'y': res.data[i]['customer_part'],
                'place': i + 1,
                'customer_part': res.data[i]['customer_part'],
                'shop_name': res.data[i]['shop_name'],
                'dateFrom': Date.parse(this.dateFrom),
              });
            }
          }
          if (res.data.length > 0) {
            if (this.maximalChain['customer_part'] < res.data[0]['customer_part']) {
              this.maximalChain = {
                'y': res.data[0]['customer_part'],
                'customer_part': res.data[0]['customer_part'],
                'shop_name': res.data[0]['shop_name'],
                'dateTo': Date.parse(this.dateTo),
                'dateFrom': Date.parse(this.dateFrom),
              };
            }
          }
          this._requestBlockScreenService.counter = this._requestBlockScreenService.counter + 1;
          if (this._salesReportDataService._compCheck === 'Days') {
            this.dateFromP = this.dateFrom.slice(-2) + '.' +  this.dateFrom.slice(5, 7);
            this.date.setDate(this.date.getDate() - 1);
            this.dateTo = this.date.getFullYear() + '-' + ('0' + (this.date.getMonth() + 1)).slice(-2) + '-' +
              ('0' + this.date.getDate()).slice(-2);
            this.dateFrom = this.dateTo;
          }
          if (this._salesReportDataService._compCheck === 'Weeks') {
            this.dateFromP = this.dateFrom.slice(-2) + '.' +  this.dateFrom.slice(5, 7);
            this.date.setDate(this.date.getDate() - 1);
            this.dateTo = this.date.getFullYear() + '-' + ('0' + (this.date.getMonth() + 1)).slice(-2) + '-' +
              ('0' + this.date.getDate()).slice(-2);
            this.date.setDate(this.date.getDate() - 6);
            this.dateFrom = this.date.getFullYear() + '-' + ('0' + (this.date.getMonth() + 1)).slice(-2) + '-' +
              ('0' + this.date.getDate()).slice(-2);
          }
          this.getDinamics();
        },
        (err: any) => {this._systemMesService.systemErrorMessage = err}
        );
    }
    else {
      if (this._salesReportDataService._compCheck === 'Days') {
        this.getSaleToday();
      }
      else {
        this.prepareFinData();
      }
    }
  }

  public getSaleToday() {
        //this.rbs.setDownloadScreen();
        this._saleTodayService.getSaleToday()
          .takeWhile(() => this.alive)
          .subscribe(
          (res: any) => {
            for (let i = 0; i < res.data.length; i++) {
              if (res.data[i]['segmentcode'] === this.segmentCode) {
                this._dataMy.push({
                  'x': Date.parse(this.currentDate),
                  'y': res.data[i]['cntper'],
                  'place': '',
                  'customer_part': res.data[i]['cntper'],
                  'shop_name': this._dataMy[0]['shop_name'],
                  'dateFrom': Date.parse(this.currentDate)
                });
              }
            }
            if (this._dataMy.length === this._requestBlockScreenService.maxCounter) {
            this._dataMy.push({
                  'x': Date.parse(this.currentDate),
                  'y': 0,
                  'place': '',
                  'customer_part': 0,
                  'shop_name': this._dataMy[0]['shop_name'],
                  'dateFrom': Date.parse(this.currentDate)
                });
          }
            this.dateToP = this.currentDate.slice(-2) + '.' +  this.currentDate.slice(5, 7);
            this.prepareFinData();
          },
          (err: any) => {
            this._systemMesService.systemErrorMessage = err;
            this.prepareFinData();
          }
        );
  }

  prepareFinData() {

    for (let i = 4; i < this._dataMy.length; i++) {
      // Расчет линии Тренда
        let p1 = (this._dataMy[i - 4]['customer_part'] + this._dataMy[i - 3]['customer_part'] +
          this._dataMy[i - 2]['customer_part'] + this._dataMy[i - 1]['customer_part']) / 4;
        let p2 = (this._dataMy[i - 4]['customer_part'] + this._dataMy[i - 3]['customer_part'] * 2 +
        this._dataMy[i - 2]['customer_part'] * 3 + this._dataMy[i - 1]['customer_part'] * 4);
        let p3 = (p2 - (p1 * 10)) / 5;
        let p4 = p1 - p3 * 2.5;
        let p5 = p3 * 5 + p4;
        this._dataTrend.push({
          'x': this._dataMy[i]['x'],
          'y': p5,
          'dateFrom': this._dataMy[i]['dateFrom']
        });
      }
    this.extraDayMin = new Date(this._dataMy[0]['x']);
    this.extraDayMax = new Date(this._dataMy[this._dataMy.length - 1]['x']);
    if (this._salesReportDataService._compCheck === 'Days') {
      this.extraDayMin.setDate(this.extraDayMin.getDate() - 1);
      this.extraDayMax.setDate(this.extraDayMax.getDate() + 1);
    }
    else {
      this.extraDayMin.setDate(this.extraDayMin.getDate() - 7);
      this.extraDayMax.setDate(this.extraDayMax.getDate() + 7);
    }
    const firstElement = {'x': this.extraDayMin};
    const lastElement = {'x': this.extraDayMax};
    this._dataMy.unshift(firstElement);
    this._dataMy.push(lastElement);
    this._dataTrend.unshift(firstElement);
    this._dataTrend.push(lastElement);
    for (let i = 0; i < this._dataMy.length; i++) {
        this._arrMaxChain.push({
          'y': this.maximalChain['customer_part'],
          'customer_part': this.maximalChain['customer_part'],
          'shop_name': this.maximalChain['shop_name'],
          'x': this._dataMy[i]['x'],
          'dateFrom': this._dataMy[i]['dateFrom'],
          'dateToMax': this.maximalChain['dateTo'],
          'dateFromMax': this.maximalChain['dateFrom']
        });
        this._arrMaxMine.push({
          'y': this.maximalMine['customer_part'],
          'customer_part': this.maximalMine['customer_part'],
          'shop_name': this.maximalMine['shop_name'],
          'x': this._dataMy[i]['x'],
          'dateFrom': this._dataMy[i]['dateFrom'],
          'dateToMax': this.maximalMine['dateTo'],
          'dateFromMax': this.maximalMine['dateFrom']
        });
      }
      this._salesReportDataService.setDataMy(this._dataMy);

    this.data = [{
      'key': 'Данные моего магазина',
      'bar': true,
      'color': 'grey',
      'values': this._dataMy
    }, {
      'key': 'Максимум по сети',
      'color': 'red',
      'values': this._arrMaxChain
    },
    {
      'key': 'Максимум по магазину',
      'color': 'orange',
      'values': this._arrMaxMine
    },
      {
      'key': 'Линия тренда',
      'color': '#03A9F4',
      'values': this._dataTrend
    }
    ];
    this.load = false;
    this.rbs.finalScreen();
    this.multiBarChart();
  }

  handleChangeOn(changeOn: Object): void {
    if (changeOn['value'] === 'Days'){
      this._salesReportDataService.setCompCheck('Days')
    }
    if (changeOn['value'] === 'Weeks'){
      this._salesReportDataService.setCompCheck('Weeks')
    }
    this.prepareParams();
  }
   public multiBarChart(){
      this.options = {
        chart: {
          type: 'linePlusBarChart',
          height: window.outerHeight * 0.8,
          // width: window.outerWidth * 0.95,
          margin: {
            left: 25,
            right: 10,
            top: 20,
          },
          clipEdge: true,
          stacked: true,
          showValues: false,
          showControls: false,
          showLegend: false,

          duration: 500,
          bars: {
            forceY: [0, this.maximalChain['y'] + 0.5],
          },
          lines:{
            // forceY: [0, this.maximalChain['y'] + 0.5],
            forceY: [0, this.maximalChain['y'] + 0.5],
          },
          bars2: {
            forceY: [0, this.maximalChain['y'] + 0.5],
          },
          lines2:{
            forceY: [0, this.maximalChain['y'] + 0.5],
          },
          x: function(p){
            return p.x;
          },
          y: function(p){
            return p.y;
          },

          xAxis: {
              tickFormat: function (d) {
                let dateX = d3.time.format('%x')(new Date(d)).split('/')[1] + '.' + d3.time.format('%x')(new Date(d)).split('/')[0] ;
                return dateX;
              },
              showMaxMin: false,
          },
           x2Axis: {
            tickFormat: function (d) {
                let dateX2 = d3.time.format('%x')(new Date(d)).split('/')[1] + '.' + d3.time.format('%x')(new Date(d)).split('/')[0] ;
                return dateX2;
              },
             showMaxMin: false,
             tickValues: 0,
          },
          y1Axis: {
            showMaxMin: false,
          },
          y2Axis: {
             tickValues: 0,
             showMaxMin: false,
          },
          y3Axis: {
             tickValues: 0,
             showMaxMin: false,
          },
          interactive: true,
          tooltips: true,
          tooltip: {
            contentGenerator: function (key) {
              let dateToStr = '';
              let dateFromStr = '';
              let dateStr = '';
              if (!key['series'][0]['key']) {
                // Основной график
                let dateT = new Date(key['data']['x']);
                dateToStr = ('0' + dateT.getDate()).slice(-2) + '.' + ('0' + (dateT.getMonth() + 1)).slice(-2);
                let yesDate: any = new Date();
                yesDate.setDate(yesDate.getDate() - 1);
                yesDate = Date.parse(yesDate);
                if (key['data']['dateFrom'] === key['data']['x']) {
                  dateStr = dateToStr;
                }
                else {
                  if (yesDate < key['data']['x']){
                  yesDate = new Date(yesDate);
                  dateToStr = ('0' + yesDate.getDate()).slice(-2) + '.' + ('0' + (yesDate.getMonth() + 1)).slice(-2);
                }
                  let dateF = new Date(key['data']['dateFrom']);
                  dateFromStr = ('0' + dateF.getDate()).slice(-2) + '.' + ('0' + (dateF.getMonth() + 1)).slice(-2);
                  if (dateFromStr === dateToStr) {
                    dateStr = dateToStr;
                  }
                  else {
                    dateStr = dateFromStr + '-' + dateToStr;
                  }
                }
                if (key['data']['place'] === ''){
                  return '<u>' + key['data']['shop_name'] + '</u><br>'
              + 'Дата: ' + dateStr + '<br>'
              + 'Проникновение: ' + '<b>' + key['data']['customer_part'].toFixed(4) + '</b>';
                }
                else {
                  return '<u>' + key['data']['shop_name'] + '</u><br>'
              + 'Дата: ' + dateStr + '<br>'
              + 'Проникновение: ' + '<b>' + key['data']['customer_part'].toFixed(4) + '</b>' + '<br>'
               + 'Место: ' + '<b>' + key['data']['place'] + '</b>' ;
                }
            }
              else {
                // Линия тренда
                if(key['series'][0]['key'] === 'Линия тренда'){
                  let dateT = new Date (key['point']['x']);
                  dateToStr = ('0' + dateT.getDate()).slice(-2) + '.' + ('0' + (dateT.getMonth() + 1)).slice(-2);
                  if (key['point']['x'] === key['point']['dateFrom']) {
                    dateStr = dateToStr;
                  }
                  else {
                    let dateF = new Date(key['point']['dateFrom']);
                     dateFromStr = ('0' + dateF.getDate()).slice(-2) + '.' + ('0' + (dateF.getMonth() + 1)).slice(-2);
                     dateStr = dateFromStr + '-' + dateToStr;
                  }
                  return 'Дата: ' + dateStr + '<br>' +
                  'Тренд: ' + key['point']['y'].toFixed(4);
                }
                // Линии максимумов
                let dateT = new Date(key['point']['dateToMax']);
                dateToStr = ('0' + dateT.getDate()).slice(-2) + '.' + ('0' + (dateT.getMonth() + 1)).slice(-2);
                if (key['point']['dateToMax'] === key['point']['dateFromMax']) {
                  dateStr = dateToStr;
                }
                else {
                  let dateF = new Date(key['point']['dateFromMax']);
                  dateFromStr = ('0' + dateF.getDate()).slice(-2) + '.' + ('0' + (dateF.getMonth() + 1)).slice(-2);
                  dateStr = dateFromStr + '-' + dateToStr;
                }
                return '<u>' + key['point']['shop_name'] + '</u><br>'
                  + 'Дата: ' + dateStr + '<br>'
                  + 'Проникновение: ' + '<b>' +key['point']['customer_part'].toFixed(4) + '</b>';
              }
            },
          },
        }
      };
  }
  private ngAfterViewChecked(): void {
    const sdm: any = document.getElementById('segmentDynamicMonth');
    if (sdm){
      let nvBars = sdm.getElementsByClassName('nv-bars');
      if (nvBars.length > 0){
        for (let j = 0; j < nvBars.length; j++) {
          let aRect: any = nvBars[j].getElementsByTagName('rect');
          for (let i = 1; i < aRect.length - 1; i++) {
            if (aRect[i].__data__['x'] === this._dataMy[this._dataMy.length - 2].x) {
              aRect[i].setAttribute('fill', 'orange');
            }
            else {
              if ((new Date(aRect[i].__data__['x'])).getDay() === 0) {
              aRect[i].setAttribute('fill', '#388E3C');
            }
              if ((new Date(aRect[i].__data__['x'])).getDay() === 6) {
                aRect[i].setAttribute('fill', '#4CAF50');
              }
            }
          }
        }
      }
    }
  }
  public showByDiv() {
     this.segmentRatingComponent.showByDivision();
  }

  private ngOnDestroy(): void {
    this.alive = false;
    try {
        document.getElementsByClassName('nvtooltip xy-tooltip')[0].remove();
    } catch (e) {}
  }

}
