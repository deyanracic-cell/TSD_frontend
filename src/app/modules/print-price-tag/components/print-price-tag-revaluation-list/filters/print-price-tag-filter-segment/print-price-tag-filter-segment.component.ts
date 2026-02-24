import { Component, Inject, OnInit } from '@angular/core';
import { ISegment } from '../../../../models/filters';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material';
import { PrintPriceTagStoreService } from '../../../../stores/print-price-tag-store.service';

@Component({
  selector: 'app-print-price-tag-filter-segment',
  templateUrl: './print-price-tag-filter-segment.component.html',
  styleUrls: ['./print-price-tag-filter-segment.component.scss']
})
export class PrintPriceTagFilterSegmentComponent implements OnInit {

  constructor(private matDialogRef: MatDialogRef<PrintPriceTagFilterSegmentComponent>,
              @Inject(MAT_DIALOG_DATA) public selection: ISegment[],
              public store: PrintPriceTagStoreService) {
  }

  ngOnInit() {
  }

  compareFunction = (o1: ISegment, o2: ISegment) => o1.segmentCode === o2.segmentCode;

  clearFilter() {
    this.store.clearSelected('segment');
    this.matDialogRef.close(true)
  }

  choseFilter() {
    this.store.setSelectedSegments(...this.selection);
    this.matDialogRef.close(true);
  }

}
