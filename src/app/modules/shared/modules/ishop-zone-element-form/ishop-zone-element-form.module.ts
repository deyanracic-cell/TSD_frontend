import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IshopZoneElementFormComponent } from './ishop-zone-element-form.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedModule } from '../../shared.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModule,
  ],
  declarations: [IshopZoneElementFormComponent],
  exports: [IshopZoneElementFormComponent],
})
export class IshopZoneElementFormModule { }
