import {Component, EventEmitter, OnInit, Output} from '@angular/core';
import { TrademarkDataService } from '../../services/trademark-data.service';

@Component({
  selector: 'app-trademark-datapicker',
  templateUrl: './trademark-datapicker.component.html',
  styleUrls: ['./trademark-datapicker.component.css']
})
export class TrademarkDatapickerComponent implements OnInit {
  @Output() changedDate = new EventEmitter();

  constructor(public trademarkDataService: TrademarkDataService) { }

  ngOnInit() {
    this.trademarkDataService.dateMode = this.trademarkDataService.dateMode || 'Вчера'
  }

  public changeDateFormat (value) {
    this.trademarkDataService.dateMode = value
  }

}
