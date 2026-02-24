import { TrustAcceptanceComponent } from './components/trust-acceptance/trust-acceptance.component';
import { ContractorsListComponent } from './components/contractors-list/contractors-list.component';
import { PickDocumentsComponent } from './components/pick-documents/pick-documents.component';
import { TaskComponent } from './components/task/task.component';
import { AlcoholAcceptanceComponent } from './components/alcohol-acceptance/alcohol-acceptance.component';
import { GeneralAcceptanceComponent } from './components/general-acceptance/general-acceptance.component';
import { ActiveTasksComponent } from './components/active-tasks/active-tasks.component';
import { PalletsListComponent } from './components/pallets-list/pallets-list.component';
import { DeleteByMarkComponent } from './components/delete-by-mark/delete-by-mark.component';
import { TrustAcceptanceDocumentsComponent } from "./components/trust-acceptance-documents/trust-acceptance-documents.component";
import {NotAcceptedWaresComponent} from "./components/not-accepted-wares/not-accepted-wares.component";
export const TrustAcceptanceRoutes = [
  {
    path: '',
    component: TrustAcceptanceComponent
  },
  {
    path: 'documents',
    component: TrustAcceptanceDocumentsComponent
  },
  // {
  //   path: 'contractors',
  //   component: ContractorsListComponent
  // },
  // {
  //   path: 'documents',
  //   component: PickDocumentsComponent
  // },
  {
    path: 'task',
    component: TaskComponent
  },
  {
    path: 'alcohol',
    component: AlcoholAcceptanceComponent
  },
  {
    path: 'general',
    component: GeneralAcceptanceComponent
  },
  {
    path: 'active',
    component: ActiveTasksComponent
  },
  {
    path: 'pallets',
    component: PalletsListComponent
  },
  {
    path: 'delete',
    component: DeleteByMarkComponent
  },
  {
    path: 'notacepted',
    component: NotAcceptedWaresComponent
  },
];
