import { Component, Input, OnInit } from '@angular/core';
import { SelectionModel } from '@angular/cdk/collections';
import { IRevaluationWare } from '../../../models/revaluation-wares';
import { PrintPriceTagStoreService } from '../../../stores/print-price-tag-store.service';
import { MatDialog } from '@angular/material';
import { ITemplate } from '../../../models/template';
import { NumericInputModalComponent } from '../../common/numeric-input-modal/numeric-input-modal.component';
import { filter, switchMap, tap } from 'rxjs/operators';
import { PrintPriceTagService } from '../../../services/print-price-tag.service';
import { pipe } from '@angular/core/src/render3';
import { FormTemplatesService } from 'app/modules/print-price-tag/services/form-templates.service';

@Component({
  selector: 'app-wares',
  templateUrl: './wares.component.html',
  styleUrls: ['./wares.component.scss']
})
export class WaresComponent implements OnInit {

  @Input() selectionWares: SelectionModel<IRevaluationWare> = new SelectionModel<IRevaluationWare>(true);

  constructor(public store: PrintPriceTagStoreService,
              private dialog: MatDialog,
              private service: PrintPriceTagService,
              private formTemplatesService: FormTemplatesService) {
  }
  numberSelcetedPriceTag: number = 0
  ngOnInit() { }

  masterToggleAll() {
    this.store.isAllSelectedWare ? this.store.isAllSelectedWare = false: 
    this.store.isAllSelectedWare = true
    
    this.isAllSelected() ? this.selectionWares.clear()
      : this.selectionWares.select(...this.store.RevaluationWares.filteredWares);
      
  }

  isAllSelected(): boolean {
    return this.store.RevaluationWares.filteredWares.length &&
      this.store.RevaluationWares.filteredWares.every(ware => this.selectionWares.isSelected(ware));
  }

  isOneSelected(): boolean {
    return this.store.RevaluationWares.filteredWares.some(w => this.selectionWares.isSelected(w))
  }

  toggleWare(checkbox) {
    this.selectionWares.toggle(checkbox.source.value);
    
    if(this.store.isAllSelectedWare) 
      this.store.isAllSelectedWare = false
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
        tap(res => {
          this.numberSelcetedPriceTag = res
        }),
        switchMap(() => {
          return this.service.AttachTemplates({
            userid: this.store.getUserId(),
            tasks: this.formTemplatesService.formTask(ware, template, this.selectionWares.selected, this.numberSelcetedPriceTag)
          }, this.store.futuretasks)
        }),
        tap(() => {
          template.quantity = this.numberSelcetedPriceTag
          this.formTemplatesService.setQuantityForSelectedWares(template, this.numberSelcetedPriceTag, this.selectionWares.selected)
          this.numberSelcetedPriceTag = 0
        })
      ).subscribe()
  }

  checkTotalQuantity(): boolean {
    const wares = this.store.RevaluationWares.wares;
    return wares.totalQuantity > wares.wares.length;
  }

  loadPortion() {
    this.store.prepareWaresRevaluationWares(this.store.RevaluationWares.action).subscribe(
      ()=>this.masterToggleAll());
  }

}
