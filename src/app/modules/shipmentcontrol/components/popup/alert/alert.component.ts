import { Component, OnInit, Inject, ViewChild } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from "@angular/material";

interface IParamsAlert {
  title: string,
  content?: string,
  buttonYes?: boolean,
  buttonNo?: boolean,
}

@Component({
  selector: 'alcohol-acceptance-alert-modal',
  templateUrl: './alert.component.html',
  styleUrls: ['./alert.component.css']
})
export class AlertComponent implements OnInit {

  constructor(
    public dialogRef: MatDialogRef<AlertComponent>,
    @Inject(MAT_DIALOG_DATA) public data: IParamsAlert
  ) {}

  ngOnInit() {

  }

}
