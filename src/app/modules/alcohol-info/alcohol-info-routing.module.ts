import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AlcoholInfoComponent } from './components/alcohol-info/alcohol-info.component';

const routes: Routes = [
  {
    path: '',
    component: AlcoholInfoComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AlcoholInfoRoutingModule { }
