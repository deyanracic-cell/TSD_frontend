import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AcceptanceRoutes } from './acceptance.routes';

import { SharedModule } from '../shared/shared.module';

import { AcceptanceComponent } from './components/acceptance.component';
import { AcceptanceScannerComponent } from './components/scanner/scanner.component';
import { AcceptanceListComponent } from './components/list/acceptance-list.component';

import { AcceptanceService } from './services/acceptance.service';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild(AcceptanceRoutes),

    SharedModule
  ],
  declarations: [
    AcceptanceComponent,
    AcceptanceScannerComponent,
    AcceptanceListComponent,
  ],
  providers: [
    AcceptanceService
  ]
})
export class AcceptanceModule { }
