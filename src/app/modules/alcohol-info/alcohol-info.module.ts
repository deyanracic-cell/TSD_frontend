import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AlcoholInfoRoutingModule } from './alcohol-info-routing.module';
import { AlcoholInfoComponent } from './components/alcohol-info/alcohol-info.component';
import { SharedModule } from '../shared/shared.module';

@NgModule({
  imports: [
    CommonModule,
    AlcoholInfoRoutingModule,
    SharedModule,
  ],
  declarations: [AlcoholInfoComponent]
})
export class AlcoholInfoModule { }
