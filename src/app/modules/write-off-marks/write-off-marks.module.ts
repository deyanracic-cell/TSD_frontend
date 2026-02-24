import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WriteOffMarksComponent } from './write-off-marks.component';
import { WriteOffMarksRouting } from './write-off-marks.routing';
import { FormsModule } from '@angular/forms';
import { SharedModule } from '../shared/shared.module';
import { WriteOffMarksApiService } from './services/write-off-marks-api.service';
import { WriteOffMarksStoreService } from './services/write-off-marks-store.service';
import { WriteOffMarksApiMockService } from './services/write-off-marks-api-mock.service';
import { DeleteMarkComponent } from './components/delete-mark/delete-mark.component';

@NgModule({
  declarations: [WriteOffMarksComponent, DeleteMarkComponent],
  imports: [
    CommonModule,
    FormsModule,
    SharedModule,
    WriteOffMarksRouting
  ],
  providers: [
    {provide: WriteOffMarksApiService, useClass: WriteOffMarksApiService},
    WriteOffMarksStoreService
  ]
})
export class WriteOffMarksModule { }
