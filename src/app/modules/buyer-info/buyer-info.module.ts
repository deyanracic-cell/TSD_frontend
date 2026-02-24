import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { BuyerInfoRoutes } from './buyer-info.routes';

import { SharedModule } from '../shared/shared.module';

import { BuyerInfoComponent } from './components/buyer-info/buyer-info.component';

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(BuyerInfoRoutes),
    FormsModule,
    SharedModule
  ],
  providers: [
  ],
  declarations: [
    BuyerInfoComponent
  ]
})
export class BuyerInfoModule { }
