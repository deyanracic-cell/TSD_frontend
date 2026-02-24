import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SoftChequePrintRoutingModule } from './soft-cheque-print-routing.module';
import { SoftChequePrintComponent } from './components/soft-cheque-print/soft-cheque-print.component';
import { SoftChequePrintService } from './services/soft-cheque-print.service';
import { SharedModule } from '../shared/shared.module';
import { FormsModule } from '@angular/forms';

@NgModule({
  imports: [
    CommonModule,
    SoftChequePrintRoutingModule,
    SharedModule,
    FormsModule,
  ],
  declarations: [SoftChequePrintComponent],
  providers: [SoftChequePrintService],
})
export class SoftChequePrintModule { }
