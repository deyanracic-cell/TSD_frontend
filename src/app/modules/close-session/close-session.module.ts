import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

import { CloseSessionRoutes } from './close-session.routes';

import { CloseSessionComponent } from './components/close-session.component';

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(CloseSessionRoutes)
  ],
  declarations: [
    CloseSessionComponent
  ]
})
export class CloseSessionModule { }
