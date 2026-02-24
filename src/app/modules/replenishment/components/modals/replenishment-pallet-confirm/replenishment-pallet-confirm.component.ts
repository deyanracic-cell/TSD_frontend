import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material';

@Component({
  selector: 'app-replenishment-pallet-confirm',
  templateUrl: './replenishment-pallet-confirm.component.html',
  styleUrls: ['./replenishment-pallet-confirm.component.css']
})
export class ReplenishmentPalletConfirmComponent implements OnInit {

  constructor(
    public dialogRef: MatDialogRef<ReplenishmentPalletConfirmComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) { }

  ngOnInit() {
  }

  close(action: string): void {
    this.data['action'] = action;
    this.dialogRef.close(true);
  }

}
