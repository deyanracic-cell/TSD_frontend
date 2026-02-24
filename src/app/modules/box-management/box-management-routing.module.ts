import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { BoxManagementComponent } from './components/box-management/box-management.component';

const routes: Routes = [
  {
    path: '',
    component: BoxManagementComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BoxManagementRoutingModule { }
