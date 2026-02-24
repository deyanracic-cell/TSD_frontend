import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SoftChequeGenerationRoutingModule } from './soft-cheque-generation-routing.module';
import { SoftChequeGenerationComponent } from './components/soft-cheque-generation/soft-cheque-generation.component';
import { SharedModule } from '../shared/shared.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SoftChequeGenerationInterfacesComponent } from './components/soft-cheque-generation-interfaces/soft-cheque-generation-interfaces.component';
import { SoftChequeGenerationStore } from './helpers/soft-cheque-generation.store';
import { SoftChequeGenerationInterfacesListComponent } from './components/soft-cheque-generation-interfaces/soft-cheque-generation-interfaces-list/soft-cheque-generation-interfaces-list.component';
import { SoftChequeGenerationEditComponent } from './components/soft-cheque-generation-edit/soft-cheque-generation-edit.component';
import { SoftChequeGenerationEditUnitComponent } from './components/soft-cheque-generation-edit/soft-cheque-generation-edit-unit/soft-cheque-generation-edit-unit.component';
import { SoftChequeGenerationViewComponent } from './components/soft-cheque-generation-view/soft-cheque-generation-view.component';

@NgModule({
  imports: [
    CommonModule,
    SoftChequeGenerationRoutingModule,
    SharedModule,
    FormsModule,
    ReactiveFormsModule,
  ],
  declarations: [
    SoftChequeGenerationComponent,
    SoftChequeGenerationInterfacesComponent,
    SoftChequeGenerationInterfacesListComponent,
    SoftChequeGenerationEditComponent,
    SoftChequeGenerationEditUnitComponent,
    SoftChequeGenerationViewComponent
  ],
  providers: [
    SoftChequeGenerationStore
  ],
  entryComponents: [
    SoftChequeGenerationEditUnitComponent
  ]
})
export class SoftChequeGenerationModule { }
