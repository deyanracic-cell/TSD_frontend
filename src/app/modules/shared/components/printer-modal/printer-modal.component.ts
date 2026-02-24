import { Component, Inject, OnInit } from '@angular/core';
import { MatCheckboxChange, MatDialogRef } from '@angular/material';
import { PrintPriceTagService } from '../../../print-price-tag/services/print-price-tag.service';
import { IPrinter } from '../../../print-price-tag/models/printer';
import { MAT_DIALOG_DATA } from "@angular/material/dialog";

@Component({
  selector: 'app-printer-modal',
  templateUrl: './printer-modal.component.html',
  styleUrls: ['./printer-modal.component.scss']
})
export class PrinterModalComponent implements OnInit {

  selected = -1;

  constructor(public dialogRef: MatDialogRef<PrinterModalComponent>,
              @Inject(MAT_DIALOG_DATA) public printers: IPrinter[]) {
  }

  ngOnInit() { }

  change(event: MatCheckboxChange, i: number) {
    event.checked ? this.selected = i : this.selected = -1;
  }

  accept() {
    this.dialogRef.close(this.printers.find((_, i) => i === this.selected));
  }

  changeOn(event: { value: string }): void {
    console.log(event.value)
    const foundIndex = this.printers.findIndex(printer => printer.guid === event.value);
    if (foundIndex !== -1) {
      this.selected = foundIndex;
      this.accept();
    }
  }

  onScan(value) {
    this.changeOn({value})
  }

}
