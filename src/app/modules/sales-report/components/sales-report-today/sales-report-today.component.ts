import { Component, ViewChild, OnInit } from '@angular/core';

import { SystemMessageService } from '../../../shared/services/system-message.service';
import { SaleTodayService } from '../../services/sale-today.service';
import { UserSegmentsService } from '../../../shared/services/user-segments.service';
import { SalesReportDataService } from '../../services/sales-report-data.service';
import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';
import { ActivatedRoute, Router } from '@angular/router';
import { GetSegmentsByMainstreamService } from '../../services/get-segments-by-mainstream.service';

@Component({
  selector: 'app-sales-report-today',
  templateUrl: './sales-report-today.component.html',
  styleUrls: ['./sales-report-today.component.css']
})
export class SalesReportTodayComponent implements OnInit {
  @ViewChild(RequestBlockScreenComponent)
   rbs: RequestBlockScreenComponent;

  public load: boolean;
  public _mode: any;
  public summaryData: Array<any>;
  public _wareCode: Array<any>;
  public segmentData: Array<any>;
  public _summa: any;
  public _articuleSum: any;
  public selectedDate: any;
  public _curTime: any;
  public key: string;
  public tooltip: any = {
  title: '',
  opacity: 0,
  posLeft: 0,
  posTop: 0,
  timer: false
};


  constructor( private _saleTodayService: SaleTodayService,
               public _systemMesService: SystemMessageService,
               private _userSegmentsService: UserSegmentsService,
               private _saleReportDataService: SalesReportDataService,
               private _router: Router,
               private _route: ActivatedRoute,
               private _getSegmentsByMainstream: GetSegmentsByMainstreamService
  ) { }

  ngOnInit() {
      this._saleReportDataService.clearSegmentData()
    if (!this._saleReportDataService.chosenMainstream) {
      this._router.navigate(['mainstream'], {relativeTo: this._route.parent})
    } else {
      this._userSegmentsService.dataRecieved.subscribe(
        (res: any) => {
          if (res === true) {
            this.getCurDate();
          }
        });
      this._saleReportDataService.setDateSelector('today');
      this.load = true;
      this.rbs.setDownloadScreen();
      this.getCurDate();
    }
  }

   public cteateReport(): void {
      // this.segmentData = this._userSegmentsService.segments;
      this.segmentData = this._saleReportDataService.segmentsAvailable;
      this._wareCode = [];
      for (let i = 0; i < this.segmentData.length; i++ ) {
        this._wareCode.push(this.segmentData[i]['wareCode']);
      }
      this._saleReportDataService.mod = 'Проникновение';
      this.rbs.setDownloadScreen();

      this._saleTodayService.getSaleToday().subscribe(
        (res: any) => {
          this.summaryData = res.data.filter(x => this._wareCode.indexOf(x.segmentcode) > 0)
          this.summaryData.sort(this.sortFunctionForSegments);
          let sum: number = 0;
          let articuleSum: number = 0;
          this.summaryData.forEach(function (item: any) {
            sum += parseInt(item.amount.toString().slice(0, -2));
            articuleSum += item.cntpurchase;
          });
          this._summa = sum.toFixed(0);
          this._summa = this._summa.replace(/(\d)(?=(\d\d\d)+([^\d]|$))/g, '$1 ');
          this._articuleSum = articuleSum.toFixed(0);
          this.rbs.finalScreen();
          this.load = false;
        },
        (err: any) => {
          this._systemMesService.systemErrorMessage = err;
          this.rbs.finalScreen()}
      );
  }

  public getCurDate() {
    if (this._userSegmentsService.dataIsRecieved === true) {
      this.selectedDate = new Date;
      this._curTime = ('0' + this.selectedDate.getHours()).slice(-2) + ':' + ('0' + this.selectedDate.getMinutes()).slice(-2);
      this.selectedDate = this.selectedDate.getFullYear() + '-' + ('0' +
        (this.selectedDate.getMonth() + 1)).slice(-2) + '-' + ('0' + this.selectedDate.getDate()).slice(-2);
      this.key = this.selectedDate;
      this._saleReportDataService.setCurTime(this._curTime);
      if (this._saleReportDataService.segmentsAvailable) {
        this.cteateReport();
      } else {
        this.getSegmentsByChosenMainstream();
      }
    }
}
  private sortFunctionForSegments(a: Object, b: Object): number {
    let first = parseInt(a['segmentname'].slice(0, 3));
    let second = parseInt(b['segmentname'].slice(0, 3));
    if (first < second) {
      return -1;
    } else if (first > second) {
      return 1;
    } else {
      return 0;
    }
  }

  showTooltip(event, title) {
  if (this.tooltip.timer) {
    clearTimeout(this.tooltip.timer);
  }
  this.tooltip.title = title;
  this.tooltip.posLeft = event.pageX + 'px';
  this.tooltip.posTop = event.pageY + 'px';
  this.tooltip.opacity = 1;
  this.tooltip.timer = setTimeout(() => this.tooltip.opacity = 0, 3000);
}

 private getSegmentsByChosenMainstream() {
    this._getSegmentsByMainstream.get(this._saleReportDataService.chosenMainstream['streamCode'])
      .subscribe(
        (res: any) => {
          if (!res.data || res.data.length === 0) {
            this._systemMesService.systemErrorMessage = 'По данному направлению нет сегментов, выберите другое';
            this._router.navigate(['mainstream'], {relativeTo: this._route.parent})
          } else {
            this.segmentData = res['data'];
            this._saleReportDataService.segmentsAvailable = this.segmentData;
            this.cteateReport();
          }
      });
  }

}
