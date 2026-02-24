import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material';

@Component({
  selector: 'app-replenishment-oldest-pallet',
  templateUrl: './replenishment-oldest-pallet.component.html',
  styleUrls: ['./replenishment-oldest-pallet.component.css']
})
export class ReplenishmentOldestPalletComponent implements OnInit {

  pallets = '';
  date = '';

  constructor(
    public dialogRef: MatDialogRef<ReplenishmentOldestPalletComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    this.dialogRef.afterOpen().subscribe(() => {
      this.pallets = this.data['pallets'].reduce((acc, val) => {
        return [...acc, val['barcode']];
      }, []).join(', ');
      this.date = this.data['pallets'][0]['oldestData'];
    });
  }

  ngOnInit() {
  }

  dialogClose(action) {
    this.dialogRef.close(action);
  }
}
