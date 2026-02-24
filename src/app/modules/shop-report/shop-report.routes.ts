import { ShopReportPeriodComponent } from './components/shop-report-period/shop-report-period.component';
import { TodayShopReportComponent } from './components/today-shop-report/today-shop-report.component';
import { SegmentSelectorComponent } from './components/segment-selector/segment-selector.component';
// import { PlanExecutionChartComponent } from './components/plan-execution-chart/plan-execution-chart.component';
import { NeedActivationGuardService } from '../shared/services/check-activation-guard.service'
import { CheckModuleAvailableGuardService } from '../shared/services/check-module-available-guard.service'
export const ShopReportRoutes = [
    // {
    //   path: 'shopreport',
    //   children: [
        {
          path: '',
          component: TodayShopReportComponent,
          // Имя задается как в возвращаемом списке доступных интерфейсов из 1с для меню
          typecode: 'SHOPREPORT',
          canActivate: [CheckModuleAvailableGuardService]
        },
        {
          path: 'period',
          component: ShopReportPeriodComponent
        },
        {
          path: 'today',
          component: TodayShopReportComponent
        },
        {
          path: 'selectsegment',
          component: SegmentSelectorComponent
        },
        // {
        //   path: 'planexec',
        //   component: PlanExecutionChartComponent
        // },
        //  {
        //   path: 'today',
        //   component: SalesReportTodayComponent
        // },
        // {
        //   path: 'segmentrating',
        //   component: SegmentRatingComponent
        // },
        // {
        //   path: 'segmentdinamics',
        //   component: SegmentDinamicsComponent
        // },
      // ]
    // }
];
