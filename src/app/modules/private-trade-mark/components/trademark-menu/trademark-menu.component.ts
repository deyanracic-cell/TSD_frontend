import { Component, OnInit } from '@angular/core';
import { TrademarkDataService } from '../../services/trademark-data.service';

@Component({
  selector: 'app-trademark-menu',
  templateUrl: './trademark-menu.component.html',
  styleUrls: ['./trademark-menu.component.css']
})
export class TrademarkMenuComponent implements OnInit {
  public menuBtns: Array<Object>;

  constructor(public _trademarkData: TrademarkDataService) {

  }

  ngOnInit() {
    this.prepareParams()
  }

  private prepareParams() {
    this.menuBtns = [
      {'mode': 'Проникновение', 'icon': 'input', 'color': 'primary'},
      {'mode': 'Товарооборот', 'icon': 'ruble', 'color': 'accent'},
      {'mode': 'Маржа', 'icon': 'percent', 'color': 'primary'},
    ];
  }
  public changeMode(mode) {
    this._trademarkData.mode = mode;
    if (mode === 'Товарооборот') {
      this._trademarkData.chartVal = 'summa'
    } else if (mode === 'Проникновение') {
      this._trademarkData.chartVal = 'customer_part'
    } else if (mode === 'Маржа') {
      this._trademarkData.chartVal = 'margin'
    }
  }

}
