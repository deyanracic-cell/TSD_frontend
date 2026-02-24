import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DocsComponent } from './components/docs/docs.component';
import { TasksListComponent } from './components/tasks-list/tasks-list.component';
import { TaskComponent } from './components/task/task.component';
import { RootComponent } from './components/root/root.component';
import { RouterModule } from '@angular/router';
import { AlcoholAcceptanceRoutes } from './alcohol-acceptance.routes';
import { AlcoholAcceptanceService } from './services/alcohol-acceptance.service';
import { AlcoholAcceptanceStore } from './helpers/alcohol-acceptance.store';
import { FormsModule } from '@angular/forms';
import { SharedModule } from '../shared/shared.module';
import { AlertComponent } from './components/popup/alert/alert.component';
import { DatePickerComponent } from './components/popup/datepicker/datepicker.component';
import { BoxComponent } from './components/box/box.component';
import { ModalComponent } from './components/popup/modal/modal.component';
import { RescanWaresComponent } from './components/rescan-wares/rescan-wares.component';

const entryComponents = [
  AlertComponent,
  DatePickerComponent,
  BoxComponent,
  ModalComponent,
  RescanWaresComponent,
]

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    SharedModule,
    RouterModule.forChild(AlcoholAcceptanceRoutes)
  ],
  providers: [
    AlcoholAcceptanceService,
    AlcoholAcceptanceStore,
  ],
  declarations: [
    RootComponent,
    DocsComponent, 
    TasksListComponent, 
    TaskComponent,
    ...entryComponents,
  ],
  entryComponents
})
export class AlcoholAcceptanceModule { }
