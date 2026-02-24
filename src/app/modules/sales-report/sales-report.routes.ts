import { SalesReportPeriodComponent } from './components/sales-report-period/sales-report-period.component';
import { SalesReportTodayComponent } from './components/sales-report-today/sales-report-today.component';
import { SegmentRatingComponent } from './components/segment-rating/segment-rating.component';
import { SegmentDinamicsComponent } from './components/segment-dinamics/segment-dinamics.component';
// import { CheckModuleAvailableGuardService } from '../shared/services/check-module-available-guard.service';
import { RerouterComponent } from './components/rerouter/rerouter.component';
import { PickMainstreamComponent } from './components/pick-mainstream/pick-mainstream.component';


export const SaleReportRoutes = [
    // {
      // path: 'salereport',
      // children: [
        {
          path: '',
          component: RerouterComponent,
          typecode: 'SALEREPORT',
          // canActivate: [CheckModuleAvailableGuardService]
        },
        {
          path: 'mainstream',
          component: PickMainstreamComponent
        },
        {
          path: 'period',
          component: SalesReportPeriodComponent
        },
         {
          path: 'today',
          component: SalesReportTodayComponent
        },
        {
          path: 'segmentrating',
          component: SegmentRatingComponent
        },
        {
          path: 'segmentdinamics',
          component: SegmentDinamicsComponent
        },
      // ]
    // }
];
