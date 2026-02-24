import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../shared/shared.module';
import { CateringComponent } from './catering.component';
import { FormsModule } from '@angular/forms';
import { CateringRoutingModule } from './catering.routing';



@NgModule({
  declarations: [
    CateringComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    SharedModule,
    CateringRoutingModule
  ],
  entryComponents: [
  ]
})
export class CateringModule { }
