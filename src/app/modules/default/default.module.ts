import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

import { DefaultRoutes } from './default.routes';

import { DefaultComponent } from './components/default.component';

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(DefaultRoutes)
  ],
  declarations: [
    DefaultComponent
  ]
})
export class DefaultModule { }
