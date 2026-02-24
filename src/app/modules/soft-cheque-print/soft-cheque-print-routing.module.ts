import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { SoftChequePrintComponent } from './components/soft-cheque-print/soft-cheque-print.component';

const routes: Routes = [{
  path: '',
  component: SoftChequePrintComponent,
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SoftChequePrintRoutingModule { }
