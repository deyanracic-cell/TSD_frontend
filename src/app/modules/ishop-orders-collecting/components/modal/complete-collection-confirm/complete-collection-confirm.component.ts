import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material';
import { WareStatuses } from '../../ware-statuses';
import { OrderWare, Picking } from 'app/modules/ishop-orders-collecting/interfaces/picking.interface';

@Component({
  selector: 'app-complete-collection-confirm',
  templateUrl: './complete-collection-confirm.component.html',
  styleUrls: ['./complete-collection-confirm.component.css']
})
export class CompleteCollectionConfirmComponent implements OnInit {

  constructor(
    public dialogRef: MatDialogRef<CompleteCollectionConfirmComponent>,
    @Inject(MAT_DIALOG_DATA) public data: Picking
  ) {

  }

  ngOnInit() {
  }

  getStatus(status: number) {
    return WareStatuses.byCode(status);
  }

  getRowColorByWare(ware: OrderWare) {
    if (ware.status === WareStatuses.not_collected.code) {
      return 'bg-danger';
    }

    if (ware.status === WareStatuses.not_enough.code) {
      return 'bg-warning';
    }

    if (ware.status === WareStatuses.absent.code) {
      return 'bg-secondary';
    }

    return '';
  }

}
