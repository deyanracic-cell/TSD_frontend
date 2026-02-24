import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ShopReportPeriodComponent } from './components/shop-report-period/shop-report-period.component';
import { ShopReportMenuComponent } from './components/shop-report-menu/shop-report-menu.component';
import { FormsModule } from '@angular/forms';
import { SharedModule } from '../shared/shared.module';
import { NvD3Module } from 'angular2-nvd3/dist/angular2-nvd3/angular2-nvd3.module';
import { ShopReportRoutes } from './shop-report.routes';
import { RouterModule } from '@angular/router';
import { GetShopInfoService } from './services/get-shop-info.service';
import { ShopReportDataService } from './services/shop-report-data.service';
import 'rxjs/add/operator/takeWhile';
import { GetShopListService } from './services/get-shop-list.service';
import { DateSelectorMenuComponent } from './components/date-selector-menu/date-selector-menu.component';
import { DateFormatPipe } from './pipes/date-format.pipe';
import { TodayShopReportComponent } from './components/today-shop-report/today-shop-report.component';
import { GetTodayShopReportService } from './services/get-today-shop-report.service';
import { GetSummaryCashDataService } from './services/get-today-summary-cash-data.service';
import { SegmentSelectorComponent } from './components/segment-selector/segment-selector.component';
import { GetPeridShopReportBySegmentsService } from './services/get-perid-shop-report-by-segments.service';
import { GetDayService } from './services/get-day.service';
import { PlanExecutionChartComponent } from './components/plan-execution-chart/plan-execution-chart.component';
import { GetSegmentsListService } from './services/get-segments-list.service';
import { Ng2FilterPipeModule } from 'ng2-filter-pipe';
import { GetPlanExecutionService } from './services/get-plan-execution.service';
import { LflDinamicsComponent } from './components/lfl-dinamics/lfl-dinamics.component';
import { SetSqliteSegmentsListService } from './services/set-sqlite-segments-list.service';
import { GetSqliteSegmentsListService } from './services/get-sqlite-segments-list.service';
import { GetAllDataByShopService } from './services/get-all-data-by-shop.service';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    SharedModule,
    NvD3Module,
    RouterModule.forChild(ShopReportRoutes),
    Ng2FilterPipeModule,
  ],
  providers: [
    ShopReportMenuComponent,
    DateSelectorMenuComponent,
    SegmentSelectorComponent,
    // PlanExecutionChartComponent,
    GetShopInfoService,
    ShopReportDataService,
    GetShopListService,
    GetTodayShopReportService,
    GetSummaryCashDataService,
    GetPeridShopReportBySegmentsService,
    GetDayService,
    GetSegmentsListService,
    GetPlanExecutionService,
    SetSqliteSegmentsListService,
    GetSqliteSegmentsListService,
    GetAllDataByShopService
  ],
  exports: [
    DateFormatPipe
  ],
  declarations: [
    ShopReportPeriodComponent,
    ShopReportMenuComponent,
    DateSelectorMenuComponent,
    DateFormatPipe,
    TodayShopReportComponent,
    SegmentSelectorComponent,
    PlanExecutionChartComponent,
    LflDinamicsComponent,
  ]
})
export class ShopReportModule { }
