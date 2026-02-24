import { Component, Output, EventEmitter, OnInit } from '@angular/core';
import { ActivatedRoute, Router} from '@angular/router';
// import { SalesReportService } from '../../services/sales-report.service';
import { SalesReportDataService } from '../../services/sales-report-data.service';

@Component({
  selector: 'app-bottom-menu',
  templateUrl: './bottom-menu.component.html',
  styleUrls: ['./bottom-menu.component.css']
})
export class BottomMenuComponent implements OnInit {
  @Output()
  changeOn = new EventEmitter();
  @Output()
  showDiv = new EventEmitter();

  private segmentRatingParams: any;


  constructor(private router: Router,
              public _salesReportDataService: SalesReportDataService,
              private route: ActivatedRoute) {
  }

  ngOnInit() {
  }


  public returnButton() {
    this.router.navigate(['period'], {
      queryParams: {mode: this._salesReportDataService._dateSelector},
      relativeTo: this.route.parent
    });
  }

  public segmentMonthRating() {
    this._salesReportDataService.setCompCheck('Rating');
    let dateToRating: any = '';
    dateToRating = new Date(this._salesReportDataService._dataMy[this._salesReportDataService._dataMy.length - 1]['x']);
    dateToRating = dateToRating.getFullYear() + '-' + ('0' + (dateToRating.getMonth() + 1)).slice(-2) +
      '-' + ('0' + (dateToRating.getDate() - 1)).slice(-2);
    let dateFromRating: any = '';
    dateFromRating = new Date(this._salesReportDataService._dataMy[0]['x']);
    dateFromRating = dateFromRating.getFullYear() + '-' + ('0' + (dateFromRating.getMonth() + 1)).slice(-2) +
      '-' + ('0' + (dateFromRating.getDate() - 1)).slice(-2);
    this.segmentRatingParams = {
      dateFrom: dateFromRating,
      dateTo: dateToRating,
      segment_code: this._salesReportDataService._segCode,
    };
    this._salesReportDataService.setRatingParams(this.segmentRatingParams);
    this._salesReportDataService.setSourceDin(true);
  }

  public getSegmentDinamic(values: string) {
    if (values === 'Days') {
      this.changeOn.emit({value: 'Days'});
    }
    else if (values === 'Weeks') {
      this.changeOn.emit({value: 'Weeks'});
    }
  }
  public showByDiv() {
    this.showDiv.emit({value: 'divisions'})
  }
}
