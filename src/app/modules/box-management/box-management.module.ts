import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BoxManagementRoutingModule } from './box-management-routing.module';
import { BoxManagementComponent } from './components/box-management/box-management.component';
import { SharedModule } from '../shared/shared.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AlertComponent } from './components/popup/alert/alert.component';
import { DatePickerComponent } from './components/popup/datepicker/datepicker.component';

const entryComponents = [
  AlertComponent,
  DatePickerComponent,
];

@NgModule({
  imports: [
    CommonModule,
    BoxManagementRoutingModule,
    SharedModule,
    FormsModule,
    ReactiveFormsModule,
  ],
  declarations: [
    BoxManagementComponent, 
    ...entryComponents
  ],
  entryComponents,
})
export class BoxManagementModule { }
