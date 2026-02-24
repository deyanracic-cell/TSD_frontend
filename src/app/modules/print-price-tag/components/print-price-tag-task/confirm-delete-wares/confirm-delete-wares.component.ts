import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material';
import { IWare } from '../../../models/ware';

@Component({
  selector: 'app-confirm-delete-wares',
  templateUrl: './confirm-delete-wares.component.html',
  styleUrls: ['./confirm-delete-wares.component.scss']
})
export class ConfirmDeleteWaresComponent implements OnInit {

  constructor(private dialogRef: MatDialogRef<ConfirmDeleteWaresComponent>,
              @Inject(MAT_DIALOG_DATA) public wares: IWare[]) { }

  ngOnInit() {}

  close(confirm: boolean) {
    this.dialogRef.close(confirm);
  }

}
