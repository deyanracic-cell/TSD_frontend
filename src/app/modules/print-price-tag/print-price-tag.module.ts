import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PrintPriceTagRoutingModule } from './print-price-tag-routing.module';
import { PrintPriceTagMenuComponent } from './components/print-price-tag-menu/print-price-tag-menu.component';
import { SharedModule } from '../shared/shared.module';
import { MaterialModule } from '../material-module/material.module';
import { PrintPriceTagRevaluationListComponent } from './components/print-price-tag-revaluation-list/print-price-tag-revaluation-list.component';
import { PrintPriceTagTaskComponent } from './components/print-price-tag-task/print-price-tag-task.component';
import { ConfirmDeleteWaresComponent } from './components/print-price-tag-task/confirm-delete-wares/confirm-delete-wares.component';
import { PrintPriceTagRevaluationWaresComponent } from './components/print-price-tag-revaluation-wares/print-price-tag-revaluation-wares.component';
import { FormsModule } from '@angular/forms';
import { PrintPriceTagFilterDirectionComponent } from './components/print-price-tag-revaluation-list/filters/print-price-tag-filter-direction/print-price-tag-filter-direction.component';
import { PrintPriceTagFilterSegmentComponent } from './components/print-price-tag-revaluation-list/filters/print-price-tag-filter-segment/print-price-tag-filter-segment.component';
import { PrintPriceTagFilterSiteComponent } from './components/print-price-tag-revaluation-list/filters/print-price-tag-filter-site/print-price-tag-filter-site.component';
import { PrintPriceTagTemplateComponent } from './components/print-price-tag-template/print-price-tag-template.component';
import { PrintPriceTagPrintingComponent } from './components/print-price-tag-printing/print-price-tag-printing.component';
import {PrintPriceTagFilterDateComponent} from './components/print-price-tag-revaluation-list/filters/print-price-tag-filter-date/print-price-tag-filter-date.component';
import { AttachTemplatesComponent } from './components/print-price-tag-task/attach-templates/attach-templates.component';
import { ReprintConfirmModalComponent } from './components/print-price-tag-printing/reprint-confirm-modal/reprint-confirm-modal.component';
import { NumericInputModalComponent } from './components/common/numeric-input-modal/numeric-input-modal.component';
import { SegmentsComponent } from './components/print-price-tag-revaluation-wares/segments/segments.component';
import { WaresComponent } from './components/print-price-tag-revaluation-wares/wares/wares.component';
import { SitesComponent } from './components/print-price-tag-revaluation-wares/sites/sites.component';
import { DirectionPipe } from './pipes/direction.pipe';
import { PrintPriceTagComponent } from './print-price-tag.component';
import { TemplatePanelComponent } from './components/common/template-panel/template-panel.component';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

@NgModule({
  imports: [
    CommonModule,
    SharedModule,
    MaterialModule,
    PrintPriceTagRoutingModule,
    FormsModule
  ],
  declarations: [
    PrintPriceTagMenuComponent,
    PrintPriceTagFilterDateComponent,
    PrintPriceTagRevaluationListComponent,
    PrintPriceTagTaskComponent,
    ConfirmDeleteWaresComponent,
    PrintPriceTagRevaluationWaresComponent,
    PrintPriceTagFilterDirectionComponent,
    PrintPriceTagFilterSegmentComponent,
    PrintPriceTagFilterDateComponent,
    PrintPriceTagFilterSiteComponent,
    PrintPriceTagTemplateComponent,
    PrintPriceTagPrintingComponent,
    AttachTemplatesComponent,
    ReprintConfirmModalComponent,
    NumericInputModalComponent,
    SegmentsComponent,
    WaresComponent,
    SitesComponent,
    DirectionPipe,
    PrintPriceTagComponent,
    TemplatePanelComponent
  ],
  entryComponents: [
    ConfirmDeleteWaresComponent,
    PrintPriceTagFilterDirectionComponent,
    PrintPriceTagFilterSegmentComponent,
    PrintPriceTagFilterSiteComponent,
    PrintPriceTagFilterDateComponent,
    PrintPriceTagTemplateComponent,
    AttachTemplatesComponent,
    ReprintConfirmModalComponent,
    NumericInputModalComponent
  ],
  providers: [
    { provide: MAT_DIALOG_DATA, useValue: {} },
    { provide: MatDialogRef, useValue: {} }
]
})
export class PrintPriceTagModule {
}
