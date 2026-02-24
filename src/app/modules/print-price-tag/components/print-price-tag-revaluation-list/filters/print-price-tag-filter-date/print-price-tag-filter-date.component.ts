import { Component, Inject, OnInit } from '@angular/core';
import { IDate } from '../../../../models/filters';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material';
import { PrintPriceTagStoreService } from '../../../../stores/print-price-tag-store.service';

@Component({
  selector: 'app-print-price-tag-filter-direction',
  templateUrl: './print-price-tag-filter-date.component.html',
  styleUrls: ['./print-price-tag-filter-date.component.scss']
})
export class PrintPriceTagFilterDateComponent implements OnInit {

  constructor(private matDialogRef: MatDialogRef<PrintPriceTagFilterDateComponent>,
              @Inject(MAT_DIALOG_DATA) public selection: IDate[],
              public store: PrintPriceTagStoreService) {
  }

  ngOnInit() {}

  compareFunction = (o1: IDate, o2: IDate) => o1.date === o2.date;

  clearFilter() {
    this.store.clearSelected('date');
    this.matDialogRef.close(true);
    this.store.actions = this.store.defaultActions;
  }

  choseFilter() {
    this.store.setSelectedDate(...this.selection);
    if(this.selection.length !== 0)
      this.store.actions = this.store.defaultActions.filter((action) => {
        if(this.store.ActionFilters.date.find(dateItem => dateItem.date === action.date).selected)
          return action
      })
    this.matDialogRef.close(true)
  }
}
