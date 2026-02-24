import {Component, OnInit, ViewChild} from '@angular/core';
import { TrademarkDataService } from '../../services/trademark-data.service';
import { GetDataService } from '../../services/get-data.service';
import { SystemMessageService } from '../../../shared/services/system-message.service';
import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';
import { RequestBlockScreenService } from '../../../shared/services/request-block-screen.service';
import {GetTrademarkListService} from "../../services/get-trademark-list.service";

@Component({
  selector: 'app-trademark-main-data',
  templateUrl: './trademark-main-data.component.html',
  styleUrls: ['./trademark-main-data.component.css']
})
export class TrademarkMainDataComponent implements OnInit {
  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  public load: boolean;
  private _params: Object;
  private alive: boolean = true;
  // public _trademarkData: Array<Object>;
  private _counter: number;

  constructor(public _trademarkData: TrademarkDataService,
              private _getDataService: GetDataService,
              private _systemMesService: SystemMessageService,
              private _requesBlockScreenService: RequestBlockScreenService,
              private _getTrademarkList: GetTrademarkListService
  ) { }

  ngOnInit() {
    this.prepareParams()
  }
  private prepareParams() {
    this.load = true;
    this.rbs.setDownloadScreen();
    this._trademarkData.chartVal = this._trademarkData.chartVal || 'summa';
    this._trademarkData.mode = this._trademarkData.mode || 'Товарооборот';
    this._trademarkData.trademarkDataVal = this._trademarkData.trademarkDataVal || [];
    this._trademarkData.trademarkListVal = this._trademarkData.trademarkListVal || [];
    this._counter = 0;
    this._trademarkData.displayView = 'table';
    if (this._trademarkData.trademarkListVal.length === 0) {
      this.getTrademarkList();
    } else {
      this.getData()
    }
  }

  private getTrademarkList() {
    this._getTrademarkList.get()
      .subscribe(
        (res: any) => {
          this._trademarkData.trademarkListVal = res.data;
          this._requesBlockScreenService.counter = 0;
          this._requesBlockScreenService.maxCounter = this._trademarkData.trademarkListVal.length;
          this.getData()
        },
        (err: any) => this.errMsg(err)
      );
  }

  private getData() {
    if (this._counter === this._trademarkData.trademarkListVal.length) {
      this._counter = 0;
      this.calculateValues()
    } else {
      this._params = {
        'trademark': '1',
      };
      this._getDataService.get(this._params)
        .subscribe(
          (res: any) => {
            this._trademarkData.trademarkDataVal.push(res['data'][0]);
            this._counter++;
            this._requesBlockScreenService.counter++;
            this.getData();
          },
          (err: any) => this.errMsg(err)
        )
    }
  }
  private errMsg(err) {
    this._systemMesService.systemErrorMessage = err;
    this.rbs.finalScreen();
    this.load = false;

  }

  private calculateValues() {
    this.load = false;
    this.rbs.finalScreen();
  }
  public clickCell(cell, mark) {
    if (cell === 'name') {
      this._trademarkData.markChosen = mark;
      this._trademarkData.displayView = 'chart';
    }
  }
}
