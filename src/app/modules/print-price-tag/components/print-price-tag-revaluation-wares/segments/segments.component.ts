import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { IRevaluationSegment, IRevaluationWare } from '../../../models/revaluation-wares';
import { ITemplate } from '../../../models/template';
import { NumericInputModalComponent } from '../../common/numeric-input-modal/numeric-input-modal.component';
import { filter, switchMap, tap } from 'rxjs/operators';
import { SelectionModel } from '@angular/cdk/collections';
import { PrintPriceTagStoreService } from '../../../stores/print-price-tag-store.service';
import { MatDialog } from '@angular/material';
import { PrintPriceTagService } from '../../../services/print-price-tag.service';
import { IWare } from 'app/modules/print-price-tag/models/ware';
import { RequestBlockScreenComponent } from 'app/modules/shared/components/request-block-screen/request-block-screen.component';
import { FormTemplatesService } from 'app/modules/print-price-tag/services/form-templates.service';


@Component({
  selector: 'app-segments',
  templateUrl: './segments.component.html',
  styleUrls: ['./segments.component.scss']
})
export class SegmentsComponent implements OnInit {

  @Input() selectionSegments: SelectionModel<IRevaluationSegment> = new SelectionModel<IRevaluationSegment>(true);
  @Input() selectionWares: SelectionModel<IRevaluationWare> = new SelectionModel<IRevaluationWare>(true);
  opened = {};

  constructor(public store: PrintPriceTagStoreService,
    private dialog: MatDialog,
    private service: PrintPriceTagService) {
  }

  ngOnInit() {
  }

  masterToggleAll() {
    if (this.isAllSelected()) {
      this.selectionSegments.clear();
      this.selectionWares.clear();
    } else {
      this.selectionSegments.select(...this.store.RevaluationWares.filteredSegment);
      this.selectionWares.select(...this.store.RevaluationWares.filteredSegment.reduce(
        (acc, s) => [...acc, ...s.data], []
      ));
    }
  }

  isAllSelected(): boolean {
    let result = true;
    this.store.RevaluationWares.filteredSegment.forEach(s => {
      result = result && s.data.length && s.data.every(ware => result && this.selectionWares.isSelected(ware));
    });
    return result;
  }

  isOneSelected(): boolean {
    let result = false;
    this.store.RevaluationWares.filteredSegment.find(s => {
      if (s.data.some(w => this.selectionWares.isSelected(w))) {
        result = true;
        return true;
      }
    });
    return result;
  }


  masterToggleSegment(segment: IRevaluationSegment) {
    this.selectionSegments.select(segment);
    this.isAllWaresInSegmentSelected(segment) ? this.selectionWares.deselect(...segment.data)
      : this.selectionWares.select(...segment.data);
  }

  isAllWaresInSegmentSelected(segment: IRevaluationSegment): boolean {
    let result = true;
    if (segment.data && segment.data.length) {
      segment.data.forEach(ware => {
        result = result && this.selectionWares.isSelected(ware)
      });
      return result;
    }
  }

  isOneWareInSegmentSelected(segment: IRevaluationSegment): boolean {
    if (segment.data) {
      return segment.data.some(ware => this.selectionWares.isSelected(ware));
    }
  }

  toggleWare(checkbox) {
    this.selectionWares.toggle(checkbox.source.value);
  }

  loadPortion() {
    this.store.prepareSegmentRevaluationWares(this.store.RevaluationWares.action).pipe(
      tap((segments: IRevaluationSegment[]) => {
        const segmentsDict = segments.reduce((acc, segment) => {
          acc[segment.code] = segment;
          return acc;
        }, {});
        setTimeout(() => this.selectionSegments.selected.forEach(segment => {
          if (segmentsDict[segment.code]) {
            this.selectionWares.select(...segmentsDict[segment.code].data);
          }
        }))
      })
    ).subscribe();
  }

  combineTaskAndTemplates(wares: IRevaluationWare[], template:ITemplate){
    return wares.map((ware)=>{
      if(ware.template.some((temp)=>temp.template === template.guid))
        return {barcode: ware.wares.code, template: template.guid, quantity: template.quantity}
    })
}

  openNumericInput(ware: IRevaluationWare, template: ITemplate) {
    const dialogRef = this.dialog.open(NumericInputModalComponent, {
      data: this.selectionWares.selected.find((w) => w.wares.code === ware.wares.code) ?
        this.selectionWares.selected.length : this.selectionWares.selected.length + 1,
      minWidth: '100vw'
    });

    dialogRef.afterClosed()
      .pipe(
        filter(res => !!res),
        tap(res => template.quantity = res),
        switchMap(()=>{

          const tasks = this.selectionWares.selected.length ?
            this.combineTaskAndTemplates(this.selectionWares.selected, template): 
            [
              {
                guid: ware.task,
                templates: [{ template: template.template, quantity: template.quantity }]
              },
            ]

          // if(!tasks.find((w)=>w.barcode === ware.wares.code)){
          //   tasks.push({barcode: ware.wares.code, template: template.guid, quantity: template.quantity})
          // }
          
          return this.service.AttachTemplates({
            userid: this.store.getUserId(),
            tasks: [{
              guid: ware.task,
              templates: [{ template: template.template, quantity: template.quantity }]
            }, ]
          }, this.store.futuretasks)
        })
      )
      .subscribe()
  }


}
