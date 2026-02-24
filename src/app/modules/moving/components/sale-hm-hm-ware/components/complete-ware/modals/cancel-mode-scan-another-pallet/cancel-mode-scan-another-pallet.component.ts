import { Component, OnInit } from '@angular/core';
import { MatDialogRef } from "@angular/material/dialog";

@Component({
  selector: 'app-cancel-mode-scan-another-pallet',
  templateUrl: './cancel-mode-scan-another-pallet.component.html',
  styleUrls: ['./cancel-mode-scan-another-pallet.component.css']
})
export class CancelModeScanAnotherPalletComponent implements OnInit {

  constructor(private dialogRef: MatDialogRef<CancelModeScanAnotherPalletComponent>) { }

  ngOnInit() {
  }

  onScan(value) {
    this.changeOn({ value });
  }

  changeOn(scanned: { value: string }): void {
    if (scanned.value) {
      this.dialogRef.close(scanned.value);
    }
  }

  close() {
    this.dialogRef.close();
  }

}
