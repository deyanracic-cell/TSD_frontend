import {Component, EventEmitter, Input, OnInit, Output} from '@angular/core';
import { SalesReportDataService } from '../../services/sales-report-data.service';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'sales-report-nav',
  templateUrl: './navigation.component.html',
  styleUrls: ['./navigation.component.css']
})
export class NavigationComponent implements OnInit {
  // @Output()
  // event = new EventEmitter();

  public dateSelector: any;
  public _curTime: any;


  constructor( public  _saleReportDataService: SalesReportDataService,
               private router: Router,
               private route: ActivatedRoute
  ) {}

  ngOnInit() {
    this.dateSelector = this._saleReportDataService._dateSelector;
    this._curTime = this._saleReportDataService._curTime;
  }


  public setDateToday() {
    this._saleReportDataService.setDateSelector('today');
    this.dateSelector = this._saleReportDataService._dateSelector;
    this._curTime = this._saleReportDataService._curTime;
    this.router.navigate(['today'], { relativeTo: this.route.parent } );
  }

  public setDateYesterday() {
    this._saleReportDataService.setDateSelector('yesterday');
    this.dateSelector = this._saleReportDataService._dateSelector;
    this.router.navigate(['period'], { queryParams: {mode: this.dateSelector }, relativeTo: this.route.parent } );
  }

  public setDateMonth() {
    this._saleReportDataService.setDateSelector('month');
    this.dateSelector = this._saleReportDataService._dateSelector;
    this.router.navigate(['period'], { queryParams: {mode: this.dateSelector }, relativeTo: this.route.parent } );
  }
  // public changedDateComp(val) {
  //   if (val === 'DD') {
  //      this.event.emit('LFL')
  //   }
  //   else if (val === 'LFL') {
  //     this.event.emit('DD')
  //   }
  // }
}
