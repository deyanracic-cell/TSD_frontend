import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material';
import { ReplenishmentAction } from '../../../models/enums';

@Component({
  selector: 'app-replenishment-ware-confirm',
  templateUrl: './replenishment-ware-confirm.component.html',
  styleUrls: ['./replenishment-ware-confirm.component.css']
})
export class ReplenishmentWareConfirmComponent implements OnInit {

  full_shelf = ReplenishmentAction.full_shelf;
  empty_pallet = ReplenishmentAction.empty_pallet;

  constructor(
    public dialogRef: MatDialogRef<ReplenishmentWareConfirmComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) { }

  ngOnInit() {
  }

  dialogClose(action) {
    this.dialogRef.close(action)
  }

}
