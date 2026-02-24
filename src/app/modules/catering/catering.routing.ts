import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { CateringComponent } from './catering.component';



const routes: Routes = [
  {
    component: CateringComponent,
    path: '',
    children: [
      // {
      //   path: 'start-menu',
      //   component: StartMenuComponent
      // },
      // {
      //   path: '',
      //   redirectTo: 'start-menu',
      //   pathMatch: 'full'
      // }
    ]

  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [ RouterModule ]
})
export class CateringRoutingModule { }
