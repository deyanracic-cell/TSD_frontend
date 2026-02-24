import { ScanningWaresComponent } from './components/scanning-wares/scanning-wares.component';
import { TaskCreationComponent } from './components/task-creation/task-creation.component';
import { StartComponentComponent } from './start-component.component';
import { CheckTaskComponent } from './components/check-task/check-task.component';
import {RouterModule, Routes} from "@angular/router";
import {NgModule} from "@angular/core";

const routes: Routes = [
  {
    path: '',
    component: StartComponentComponent,
    children: [
      {
        path: 'check',
        component: CheckTaskComponent
      },
      {
        path: 'start',
        component: TaskCreationComponent
      },
      {
        path: 'scanning',
        component: ScanningWaresComponent
      },
      {
        path: '',
        redirectTo: 'check',
        pathMatch: 'full'
      }
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [ RouterModule ]
})
export class RecyclingRoutesModel {}

