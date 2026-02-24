import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { RouterModule } from "@angular/router";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { WorkersTrackingRoutes } from "./workers-tracking.routes";
import { WorkersTrackingComponent } from "./components/workers-tracking.component";
import { ReasonsModalComponent } from "./components/workers-tracking-table/modal/reasons/reasons";
import { CurrentModalComponent } from "./components/workers-tracking-current/modal/current-modal";
import { PresenceModalComponent } from "./components/workers-tracking-table/modal/presence/presence";
import { PlanModalComponent } from "./components/workers-tracking-plan/modal/plan-modal";
import { DetailsModalComponent } from "./components/workers-tracking-table/modal/details/details";
import { DateModalComponent } from "./components/workers-tracking-table/modal/date/date";
import { NightModalComponent } from "./components/workers-tracking-table/modal/night/night-modal";
import { ConfModalComponent } from "./components/workers-tracking-plan/modal/conf-modal";
import { ZonesService } from "./services/zones.service";
import { DeviationsService } from "./services/deviations.service";
import { ProxyService } from "./services/proxy.service";
import { TableService } from "./services/table.service";
import { TimeTypeService } from "./services/time-type.service";
import { DirectionsService } from "./services/directions.service";
import { HttpService } from "./services/http.service"
import { WorkersTrackingCurrentComponent } from "./components/workers-tracking-current/workers-tracking-current.component";
import { WorkersTrackingPlanComponent } from "./components/workers-tracking-plan/workers-tracking-plan.component";
import { WorkersTrackingTableComponent } from "./components/workers-tracking-table/workers-tracking-table.component";
import { WorkersTrackingDirectionsComponent } from "./components/workers-tracking-directions/workers-tracking-directions.component";
import { TransformShortTimePipe } from "./components/workers-tracking-table/transform-short-time.pipe";
import { TransformTimePipe } from "./components/workers-tracking-table/transform-time.pipe";
import { FullNamePipe } from "./components/workers-tracking-table/full-name.pipe";
import { SharedModule } from "../shared/shared.module";
import { PreloaderComponent } from "./components/preloader/preloader";
import { NvD3Module } from "angular2-nvd3/dist/angular2-nvd3/angular2-nvd3.module";
import { Transform1cTimePipe } from "./components/workers-tracking-table/transform1c-time.pipe";
import { PrescencePipe } from "./pipes/prescence.pipe";
import { WorkersTrackingOutsourcingComponent } from "./components/workers-tracking-outsourcing/workers-tracking-outsourcing.component";
import { OutsourcingService } from "./services/outsourcing.service";
import { WorkersTrackingTopNavbarComponent } from './components/workers-tracking-top-navbar/workers-tracking-top-navbar.component';
import { WorkersParttimePlanComponent } from './components/workers-tracking-parttime/workers-parttime-plan.component';
import { KeyboardModalParttimeComponent } from './components/modal/keyboard/keyboard-modal';
import { DateModalParttimeComponent } from './components/workers-tracking-parttime/modal/date/date';
import {WorkersParttimeApiService} from "./services/workshop-parttime-api.service";
import {CheckTimeRangeService} from "./services/checkDateRange.service";
import {CheckDateService} from "./services/check-date.service";

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(WorkersTrackingRoutes),
    FormsModule,
    ReactiveFormsModule,
    SharedModule,
    NvD3Module,
  ],
  providers: [
    ZonesService,
    WorkersParttimeApiService,
    DeviationsService,
    ProxyService,
    TableService,
    TimeTypeService,
    DirectionsService,
    OutsourcingService,
    HttpService,
    CheckTimeRangeService,
    CheckDateService
  ],
  declarations: [
    WorkersTrackingComponent,
    ReasonsModalComponent,
    CurrentModalComponent,
    PresenceModalComponent,
    PlanModalComponent,
    ConfModalComponent,
    DetailsModalComponent,
    DateModalComponent,
    NightModalComponent,
    WorkersTrackingComponent,
    WorkersTrackingCurrentComponent,
    WorkersTrackingPlanComponent,
    WorkersTrackingTableComponent,
    WorkersTrackingDirectionsComponent,
    TransformShortTimePipe,
    TransformTimePipe,
    FullNamePipe,
    PreloaderComponent,
    Transform1cTimePipe,
    PrescencePipe,
    WorkersTrackingOutsourcingComponent,
    WorkersTrackingTopNavbarComponent,
    WorkersParttimePlanComponent,
    KeyboardModalParttimeComponent,
    DateModalParttimeComponent
  ],
})
export class WorkersTrackingModule {}
