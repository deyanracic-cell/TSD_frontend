import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { PalletMoveRoutes } from './pallet-move.routes';

import { SharedModule } from '../shared/shared.module';

import { PalletMoveComponent } from './components/pallet-move.component';
import { PalletMoveChoiceComponent } from './components/pallet-move-choice/pallet-move-choice.component';

import { PalletMoveService } from './services/pallet-move.service';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild(PalletMoveRoutes),

    SharedModule
  ],
  declarations: [
    PalletMoveComponent,
    PalletMoveChoiceComponent
  ],
  providers: [
    PalletMoveService
  ]
})
export class PalletMoveModule { }
