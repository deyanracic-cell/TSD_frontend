import { GateQueueComponent } from './components/gate-queue.component';
import { GateQueueListComponent } from './components/gate-queue-list/gate-queue-list.component';

export const GateQueueRoutes: Array<any> = [
  // {
  //   path: 'gatequeue',
  //   children: [
      {
        path: '',
        component: GateQueueComponent
      },
      {
        path: 'list',
        component: GateQueueListComponent
      }
  //   ]
  // }
];
