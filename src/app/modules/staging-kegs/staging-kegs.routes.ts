import { CheckTaskComponent } from "./components/check-task/check-task.component";
import { StartTaskComponent } from "./components/start-task/start-task.component";
import { ScanningMarksComponent } from "./components/scanning-marks/scanning-marks.component";
import { WaitingPageComponent } from "./components/waiting-page/waiting-page.component";

export const StagingKegsRoutes = [
  {
    path: 'start',
    component: StartTaskComponent
  },
  {
    path: '',
    component: CheckTaskComponent
  },
  {
    path: 'scanner',
    component: ScanningMarksComponent
  },
  {
    path: 'waiting',
    component: WaitingPageComponent
  }
];
