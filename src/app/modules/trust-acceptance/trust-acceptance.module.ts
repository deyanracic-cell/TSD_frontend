import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TrustAcceptanceComponent } from './components/trust-acceptance/trust-acceptance.component';
import {RouterModule} from '@angular/router';
import { TrustAcceptanceRoutes } from './trust-acceptance.routes';
import { SharedModule } from '../shared/shared.module';
import { ContractorsListComponent } from './components/contractors-list/contractors-list.component';
import { GetPartnersListService } from './services/get-partners-list.service';
import { StorageService } from './services/storage.service';
import { PickDocumentsComponent } from './components/pick-documents/pick-documents.component';
import { GetDocumentsService } from './services/get-documents.service';
import { translatePipe } from './pipes/translate.pipe';
import { MakeNewTaskService } from './services/make-new-task.service';
import { AddGoodToTaskService } from './services/add-good-to-task.service';
import { ChangeTaskStatusService } from './services/change-task-status.service';
import { FormsModule } from '@angular/forms';
import { Ng2FilterPipeModule } from 'ng2-filter-pipe';
import { GetProductsByTaskService } from './services/get-products-by-task.service';
import { TaskComponent } from './components/task/task.component';
import { AlcoholAcceptanceComponent } from './components/alcohol-acceptance/alcohol-acceptance.component';
import { GeneralAcceptanceComponent } from './components/general-acceptance/general-acceptance.component';
import { ActiveTasksComponent } from './components/active-tasks/active-tasks.component';
import { GetActiveTasksService } from './services/get-active-tasks.service';
import { FilterCompletedGoodsPipe } from './pipes/filter-completed-goods.pipe';
import { HeaderAcceptanceComponent } from './components/header-acceptance/header-acceptance.component';
import { DeleteGoodService } from './services/delete-good.service';
import { PalletsListComponent } from './components/pallets-list/pallets-list.component';
import { GetPartlyAcceptedListService } from './services/get-partly-accepted-list.service';
import { DeleteByMarkComponent } from './components/delete-by-mark/delete-by-mark.component';
import { TrustAcceptanceDocumentsComponent } from './components/trust-acceptance-documents/trust-acceptance-documents.component';
import { GetProductManufacturingDates } from './services/get-dates-manufacturing.service';
import { GetDataService } from "./services/get-data.service";
import { NotAcceptedWaresComponent } from './components/not-accepted-wares/not-accepted-wares.component';

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(TrustAcceptanceRoutes),
    SharedModule,
    FormsModule,
    Ng2FilterPipeModule
  ],
  declarations: [
    TrustAcceptanceComponent,
    ContractorsListComponent,
    PickDocumentsComponent,
    translatePipe,
    TaskComponent,
    AlcoholAcceptanceComponent,
    GeneralAcceptanceComponent,
    ActiveTasksComponent,
    FilterCompletedGoodsPipe,
    HeaderAcceptanceComponent,
    PalletsListComponent,
    DeleteByMarkComponent,
    TrustAcceptanceDocumentsComponent,
    NotAcceptedWaresComponent,
  ],
  providers: [
    GetPartnersListService,
    StorageService,
    GetDocumentsService,
    MakeNewTaskService,
    AddGoodToTaskService,
    ChangeTaskStatusService,
    GetProductsByTaskService,
    GetActiveTasksService,
    HeaderAcceptanceComponent,
    DeleteGoodService,
    GetPartlyAcceptedListService,
    GetProductManufacturingDates,
    GetDataService
  ],
  schemas: [
    CUSTOM_ELEMENTS_SCHEMA
  ]
})
export class TrustAcceptanceModule { }
