import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { SoftChequeGenerationComponent } from './components/soft-cheque-generation/soft-cheque-generation.component';
import { SoftChequeGenerationInterfacesComponent } from './components/soft-cheque-generation-interfaces/soft-cheque-generation-interfaces.component';
import { SoftChequeGenerationEditComponent } from './components/soft-cheque-generation-edit/soft-cheque-generation-edit.component';
import { SoftChequeGenerationViewComponent } from './components/soft-cheque-generation-view/soft-cheque-generation-view.component';

const routes: Routes = [
  {
    path: '',
    component: SoftChequeGenerationComponent,
    children: [
      {
        path: '',
        component: SoftChequeGenerationInterfacesComponent
      },
      {
        path: 'edit',
        component: SoftChequeGenerationEditComponent,
      },
      {
        path: 'view',
        component: SoftChequeGenerationViewComponent
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SoftChequeGenerationRoutingModule { }
