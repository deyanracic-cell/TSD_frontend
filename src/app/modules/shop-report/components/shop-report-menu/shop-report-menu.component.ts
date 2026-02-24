import {Component, EventEmitter, OnInit, Output} from '@angular/core';
import { SystemMessageService } from '../../../shared/services/system-message.service';
import { ShopReportDataService } from '../../services/shop-report-data.service';

@Component({
  selector: 'app-shop-report-menu',
  templateUrl: './shop-report-menu.component.html',
  styleUrls: ['./shop-report-menu.component.css']
})
export class ShopReportMenuComponent implements OnInit {
  @Output() changedMode = new EventEmitter();


  constructor(public _systemMesService: SystemMessageService,
              public _shopReportDataService: ShopReportDataService

  ) { }

  ngOnInit() {
    this._shopReportDataService._shopMode = this._shopReportDataService._shopMode || 'ТО'
  }
  changeMode (mode) {
    this._shopReportDataService._lflDinamics = false;
    this._shopReportDataService._shopMode = mode;
    this.changedMode.emit(mode);
  }
}
