import { Component, Inject, Input, OnInit } from '@angular/core';

import { RouterOrderAnalog } from '../../interfaces/router-order-analog.interface';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material';
import {IShopStoreService} from "../../services/ishop-store.service";

@Component({
  selector: 'app-analog-list',
  templateUrl: './analog-list.component.html',
  styleUrls: ['./analog-list.component.css']
})
export class AnalogListComponent implements OnInit {

  @Input() analogs: RouterOrderAnalog[] = [];

  constructor(
    @Inject(MAT_DIALOG_DATA) data: {analogs: RouterOrderAnalog[]},
    private dialogRef: MatDialogRef<AnalogListComponent>,
    public store: IShopStoreService,
  ) {
    this.analogs = data.analogs;
  }

  ngOnInit() {
  }

  close(): void {
    this.dialogRef.close();
  }
}
