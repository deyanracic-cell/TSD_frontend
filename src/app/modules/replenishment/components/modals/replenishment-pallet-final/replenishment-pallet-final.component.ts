import {Component, Inject, OnInit} from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material';

@Component({
  selector: 'app-replenishment-pallet-final',
  templateUrl: './replenishment-pallet-final.component.html',
  styleUrls: ['./replenishment-pallet-final.component.css']
})
export class ReplenishmentPalletFinalComponent implements OnInit {

  constructor(
    public dialogRef: MatDialogRef<ReplenishmentPalletFinalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) { }

  ngOnInit() {
  }

}
