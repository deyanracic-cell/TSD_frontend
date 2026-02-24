import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { ShopReportDataService } from '../../services/shop-report-data.service';
import { ActivatedRoute, Router } from '@angular/router';
import { WorkWithEnvService } from '../../../shared/services/work-with-env.service';
import {element} from "protractor";


@Component({
  selector: 'app-date-selector-menu',
  templateUrl: './date-selector-menu.component.html',
  styleUrls: ['./date-selector-menu.component.css']
})
export class DateSelectorMenuComponent implements OnInit {
   @Output() changedDate = new EventEmitter();
   // @Output() changedChart = new EventEmitter();

  public isDesktop: boolean;
  public monthArr: Array<string>;

  constructor(public _shopReportDataService: ShopReportDataService,
              private router: Router,
              private route: ActivatedRoute,

  ) {}

  ngOnInit() {
    this._shopReportDataService._dateSelector = this._shopReportDataService._dateSelector || 'day';
    this.monthArr = ['Янв', 'Февр', 'Март', 'Апр', 'Май', 'Июнь', 'Июль', 'Авг', 'Сент', 'Окт', 'Нояб', 'Дек'];
    this.defineDevice();
  }

  public setDateToday() {
    this._shopReportDataService._dateSelector = 'today';
    this.router.navigate(['today'], { relativeTo: this.route.parent } );
  }

  public setDateYesterday() {
    this._shopReportDataService._dateSelector = 'day';
    if (this._shopReportDataService._shopMode === 'План') {
      this._shopReportDataService._shopMode = 'ТО'
    }
    this.router.navigate(['period'], { queryParams: {mode: this._shopReportDataService._dateSelector},
      relativeTo: this.route.parent } );
  }

  public setDateMonth() {
    this._shopReportDataService._dateSelector = 'month';
    if (this._shopReportDataService._shopMode === 'План' || this._shopReportDataService._shopMode === 'ПланПериод') {
      this._shopReportDataService._shopMode = 'ТО'
    }
    this.router.navigate(['period'], { queryParams: {mode: this._shopReportDataService._dateSelector },
      relativeTo: this.route.parent } );
  }

  public changeDateFormat (value) {
    if (value === 'day') {
      this.changedDate.emit(this._shopReportDataService._dateChosen);
    }
    else {
       this.changedDate.emit(this._shopReportDataService._monthChosen);
    }
  }
  private defineDevice(): void {
    this.isDesktop = WorkWithEnvService.defineEnv() === 'desktop';
  }

  public selectSegment() {
    this.router.navigate(['selectsegment'], {relativeTo: this.route.parent } );
  }
  public changePlanChart() {
    this._shopReportDataService._planChartToTime = !this._shopReportDataService._planChartToTime;
    // PlanExecutionChartComponent.
    // this.changedChart.emit(this._shopReportDataService._planChartToTime)
  }

  private ngAfterViewChecked() {
    if (document.getElementById('dateInput')) {
         document.getElementById('dateInput').setAttribute('data-date', this._shopReportDataService._dateChosen.slice(-2) + '.'
         + this._shopReportDataService._dateChosen.slice(5, 7));

    }
    else {
      if (document.getElementById('monthInput')) {
          //  document.getElementById('monthInput').setAttribute('data-date', this._shopReportDataService._monthChosen.slice(5, 7) + '.'
          // + this._shopReportDataService._monthChosen.slice(2, 4));
           document.getElementById('monthInput').setAttribute('data-date',
             this.monthArr[parseInt(this._shopReportDataService._monthChosen.slice(5, 7)) - 1])
           // document.getElementById('monthInput').setAttribute('style', 'color:red')

      }
    }
  }

}
