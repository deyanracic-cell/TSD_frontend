import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { CashboxRoutes } from './cashbox.routes';

import { SharedModule } from '../shared/shared.module';

import { CashboxComponent } from './components/cashbox.component';

import { CashboxService } from './services/cashbox.service';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild(CashboxRoutes),

    SharedModule
  ],
  declarations: [
    CashboxComponent
  ],
  providers: [
    CashboxService
  ]
})
export class CashboxModule { }
