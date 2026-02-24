import {WorkersTrackingCurrentComponent} from './components/workers-tracking-current/workers-tracking-current.component';
import {WorkersTrackingTableComponent} from './components/workers-tracking-table/workers-tracking-table.component';
import {WorkersTrackingPlanComponent} from './components/workers-tracking-plan/workers-tracking-plan.component';
import { WorkersTrackingDirectionsComponent } from './components/workers-tracking-directions/workers-tracking-directions.component';

export const WorkersTrackingOldRoutes = [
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
          path: '',
          component: WorkersTrackingDirectionsComponent
      }
];
