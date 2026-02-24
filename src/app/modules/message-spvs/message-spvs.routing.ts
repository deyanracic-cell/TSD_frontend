import { MessageSpvsComponent } from './message-spvs/message-spvs.component'
import { BeginComponent } from './begin/begin.component'
import { ScanComponent } from './scan/scan.component'
import { LoadComponent } from './load/load.component'

export const routing = [
  {
    path: '',
    component: MessageSpvsComponent
  },
  {
      path: 'begin',
      component: BeginComponent
  },
  {
      path: 'scan',
      component: ScanComponent
  },
  {
      path: 'load',
      component: LoadComponent
  }
];
