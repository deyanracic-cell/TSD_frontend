import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { KegsReportComponent } from './kegs-report.component';

const routes: Routes = [
  {
    component: KegsReportComponent,
    path: '',
    children: []
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [ RouterModule ]
})
export class KegsReportRoutingModule { }