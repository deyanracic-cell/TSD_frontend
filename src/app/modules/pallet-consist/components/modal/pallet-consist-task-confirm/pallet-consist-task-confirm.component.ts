import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material';

@Component({
  selector: 'app-pallet-consist-task-confirm',
  templateUrl: './pallet-consist-task-confirm.component.html',
  styleUrls: ['./pallet-consist-task-confirm.component.css']
})
export class PalletConsistTaskConfirmComponent implements OnInit {

  constructor(
    public dialogRef: MatDialogRef<PalletConsistTaskConfirmComponent>,
    @Inject(MAT_DIALOG_DATA) public data: {barcode: string}
  ) { }

  ngOnInit() {
  }

}
