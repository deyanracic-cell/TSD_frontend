import { Component, OnInit, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material';
import { WareStatuses } from '../../ware-statuses';

@Component({
  selector: 'app-rack-confirm',
  templateUrl: './rack-confirm.component.html',
  styleUrls: ['./rack-confirm.component.css']
})
export class RackConfirmComponent implements OnInit {

  constructor(
    public dialogRef: MatDialogRef<RackConfirmComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
  ) { }

  ngOnInit() {}

}
