import {WorkersTrackingCurrentComponent} from './components/workers-tracking-current/workers-tracking-current.component';
import {WorkersTrackingTableComponent} from './components/workers-tracking-table/workers-tracking-table.component';
import {WorkersTrackingPlanComponent} from './components/workers-tracking-plan/workers-tracking-plan.component';
import { WorkersTrackingDirectionsComponent } from './components/workers-tracking-directions/workers-tracking-directions.component';
import { WorkersTrackingOutsourcingComponent } from "./components/workers-tracking-outsourcing/workers-tracking-outsourcing.component";
import { WorkersParttimePlanComponent} from "./components/workers-tracking-parttime/workers-parttime-plan.component"

export const WorkersTrackingRoutes = [
      {
          path: 'current',
          component: WorkersTrackingCurrentComponent
      },
      {
          path: 'table',
          component: WorkersTrackingTableComponent
      },
      {
          path: 'plan',
          component: WorkersTrackingPlanComponent
      },
      {
          path: 'outsourcing',
          component: WorkersTrackingOutsourcingComponent,
      },
      {
          path: 'part-time',
          component : WorkersParttimePlanComponent
      },
      {
          path: '',
          component: WorkersTrackingDirectionsComponent
      }
];
