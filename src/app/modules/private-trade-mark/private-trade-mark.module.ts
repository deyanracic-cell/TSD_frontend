import {CUSTOM_ELEMENTS_SCHEMA, NgModule} from '@angular/core';
import { CommonModule } from '@angular/common';
import { TrademarkMenuComponent } from './components/trademark-menu/trademark-menu.component';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { SharedModule } from '../shared/shared.module';
import { NvD3Module } from 'angular2-nvd3/dist/angular2-nvd3/angular2-nvd3.module';
import { PrivateTradeMarkRoutes } from './private-trade-mark.routes';
import { TrademarkMainDataComponent } from './components/trademark-main-data/trademark-main-data.component';
import { TrademarkDataService } from './services/trademark-data.service';
import { GetDataService } from './services/get-data.service';
import { GetTrademarkListService } from './services/get-trademark-list.service';
import { TrademarkDynamicsComponent } from './components/trademark-dynamics/trademark-dynamics.component';
import { TrademarkDatapickerComponent } from './components/trademark-datapicker/trademark-datapicker.component';

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(PrivateTradeMarkRoutes),
    FormsModule,
    SharedModule,
    NvD3Module
  ],
  declarations: [
    TrademarkMenuComponent,
    TrademarkMainDataComponent,
    TrademarkDynamicsComponent,
    TrademarkDatapickerComponent
  ],
  providers: [
    TrademarkDataService,
    GetDataService,
    GetTrademarkListService
  ],
  schemas: [
    CUSTOM_ELEMENTS_SCHEMA
  ]
})
export class PrivateTradeMarkModule { }
