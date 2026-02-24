import {NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { SaleReportRoutes } from './sales-report.routes';

import { BottomMenuComponent } from './components/bottom-menu/bottom-menu.component';
import { NavigationComponent } from './components/navigation/navigation.component';
import { SalesReportPeriodComponent } from './components/sales-report-period/sales-report-period.component';
import { SegmentDinamicsComponent } from './components/segment-dinamics/segment-dinamics.component';
import { SegmentRatingComponent } from './components/segment-rating/segment-rating.component';

import { SaleTodayService } from './services/sale-today.service';
import { SegmentRatingService } from './services/segment-rating.service';
import { SalesReportDataService } from './services/sales-report-data.service';
import { SaleReportService } from './services/sales-report.service';
import { SharedModule } from '../shared/shared.module';
import { SalesReportTodayComponent } from './components/sales-report-today/sales-report-today.component';
import { NvD3Module } from 'angular2-nvd3/dist/angular2-nvd3/angular2-nvd3.module';
import { StrFormatPipe } from './pipes/strformat.pipes';
import { GetLaborDataService } from './services/get-labor-data.service';
import { LaborRatingComponent } from './components/labor-rating/labor-rating.component';
import 'rxjs/add/operator/takeWhile';
import { PickMainstreamComponent } from './components/pick-mainstream/pick-mainstream.component';
import { RerouterComponent } from './components/rerouter/rerouter.component';
import { GetSegmentsByMainstreamService } from './services/get-segments-by-mainstream.service';





@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(SaleReportRoutes),
    FormsModule,
    SharedModule,
    NvD3Module,
  ],
  providers: [
    SaleTodayService,
    SegmentRatingService,
    SalesReportDataService,
    SaleReportService,
    BottomMenuComponent,
    GetLaborDataService,
    GetSegmentsByMainstreamService
  ],
  declarations: [
    BottomMenuComponent,
    NavigationComponent,
    SalesReportPeriodComponent,
    SegmentDinamicsComponent,
    SegmentRatingComponent,
    SalesReportTodayComponent,
    StrFormatPipe,
    LaborRatingComponent,
    PickMainstreamComponent,
    RerouterComponent
  ]
})
export class SalesReportModule { }
