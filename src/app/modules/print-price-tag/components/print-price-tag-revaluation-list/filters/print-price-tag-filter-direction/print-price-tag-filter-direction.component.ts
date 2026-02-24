import { Component, Inject, OnInit } from '@angular/core';
import { IDirection } from '../../../../models/filters';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material';
import { PrintPriceTagStoreService } from '../../../../stores/print-price-tag-store.service';

@Component({
  selector: 'app-print-price-tag-filter-direction',
  templateUrl: './print-price-tag-filter-direction.component.html',
  styleUrls: ['./print-price-tag-filter-direction.component.scss']
})
export class PrintPriceTagFilterDirectionComponent implements OnInit {

  constructor(private matDialogRef: MatDialogRef<PrintPriceTagFilterDirectionComponent>,
              @Inject(MAT_DIALOG_DATA) public selection: IDirection[],
              public store: PrintPriceTagStoreService) {
  }

  ngOnInit() {
  }

  compareFunction = (o1: IDirection, o2: IDirection) => o1.directionCode === o2.directionCode;

  clearFilter() {
    this.store.clearSelected('direction');
    this.matDialogRef.close(true)
  }

  choseFilter() {
    this.store.setSelectedDirections(...this.selection);
    this.matDialogRef.close(true)
  }
}
