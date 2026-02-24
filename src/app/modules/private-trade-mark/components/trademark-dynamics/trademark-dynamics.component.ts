import {Component, OnInit, ViewChild, ViewEncapsulation} from '@angular/core';
import { TrademarkDataService } from '../../services/trademark-data.service';
import { GetDataService } from '../../services/get-data.service';
import {RequestBlockScreenComponent} from "../../../shared/components/request-block-screen/request-block-screen.component";
declare let d3: any;
// import 'd3';
// import 'nvd3';

@Component({
  selector: 'app-trademark-dynamics',
  templateUrl: './trademark-dynamics.component.html',
  styleUrls: ['./trademark-dynamics.component.css'],
  encapsulation: ViewEncapsulation.None
})
export class TrademarkDynamicsComponent implements OnInit {
  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;
  private dynamicDays: number;
  private _params: Object;
  data: any;
  options: any;
  private chartData: Array<any>;
  private _date: any;
  private _dateFrom: string;
  private _counter: number;
  public load: boolean;
  public periodStart: string;
  public periodEnd: string;


  constructor(public _trademarkData: TrademarkDataService,
              private _getDataService: GetDataService
  ) { }

  ngOnInit() {
    this.prepareParams()
  }

  private prepareParams() {
    this.rbs.setDownloadScreen();
    this.load = true;
    this.dynamicDays = 21;
    this._date = new Date();
    this.periodEnd = ('0' + this._date.getDate()).slice(-2) + '.' + ('0' + (this._date.getMonth() + 1)).slice(-2);
    this.chartData = [];
    this._counter = 0;
    this.getData();
  }

  private getData() {
    if (this._counter === this.dynamicDays) {
      this.periodStart = this._dateFrom.split('-')[2] + '.' + this._dateFrom.split('-')[1];
      this.getChart()
    } else {
      this._dateFrom = this._date.getFullYear() + '-' + ('0' +(this._date.getMonth() + 1)).slice(-2) + '-' + ('0' + this._date.getDate()).slice(-2);
      this._params = {
        'trademark': this._trademarkData.markChosen,
        'date': ''
      };
      this._getDataService.get(this._params)
        .subscribe(
          (res: any) => {
            this.chartData.unshift(res.data[0]);
            this.chartData[0]['date'] = new Date(this._dateFrom).getTime();
            this.chartData[0]['dateNorm'] = this._dateFrom.split('-')[2] + '.' + this._dateFrom.split('-')[1];
            this._date = new Date(this._date.setDate(this._date.getDate() - 1));
            this._counter++;
            this.getData()
          }
        )
    }
  }

  private getChart() {
    this.data = [{
      'key': 'Динамика',
      'values': this.chartData
    }];
    let self: any = this;
    this.options = {
      chart: {
        type: 'multiBarChart',
        height: (window.outerHeight * 0.7) || (window.innerHeight * 0.7),
        // width: window.outerWidth * 0.9,
        margin:{
          left: 40,
          right: 5,
          bottom: 20,
          top: 20,
        },
        barColor: function (d: any) {
          const date = new Date(d['date']);
          const day = date.getDay();
          if (day == 0 || day ==6) {
            return '#00a379'
          } else {
            return '#757575'
          }
          // return day == (7 || 6) ? '#00a379' : 'grey';
        },
        x: function (d) {
          let date = new Date(d['date']);
          return ('0' + date.getDate()).slice(-2) + '.' + ('0' + (date.getMonth() + 1)).slice(-2)
        },
        y: function (d) {
          return d[self._trademarkData.chartVal];
        },
        showValues: true,
        showControls: false,
        showLegend: false,
        duration: 500,
        xAxis: {
          showMaxMin: false,
          ticks: 4,
        },
        // reduceXTicks: false,
        yAxis: {
          tickFormat: function (d) {
            if (self._trademarkData.mode === 'Товарооборот') {
              return d3.format(',.0f')(d / 1000);
            } else {
              return d3.format(',.0f')(d);
            }
          },
          showMaxMin: false,
        },
        interactive: false,
        tooltips: true,
        tooltip: {
          contentGenerator: function (key) {
            return '<font-size ="10px">' +
              '<table style="width: 100%; margin: 0"><tr style="border-bottom: 1px solid black"><td colspan="2" style="text-align: center"><b>' + key['data']['name'] + '</b></td></tr>' +
              '<tr><td>' + 'Дата: ' + '</td><td><b>' + key['data']['dateNorm'] + '</b></td></tr>' +
              '<tr><td>' + self._trademarkData.mode + ': ' + '</td><td><b>' +
              key['data'][self._trademarkData.chartVal].toFixed(0).replace(/(\d)(?=(\d\d\d)+([^\d]|$))/g, '$1 ') + '</b></td></tr>' +
              '</table>'
          }
        }
      }
    };
    this.load = false;
    this.rbs.finalScreen();
  }

  public returnToTable() {
    this._trademarkData.displayView = 'table';
  }

  public ngOnDestroy(): void {
    try {
      document.getElementsByClassName('nvtooltip xy-tooltip')[0].remove();
    } catch (e) {}
}

}
