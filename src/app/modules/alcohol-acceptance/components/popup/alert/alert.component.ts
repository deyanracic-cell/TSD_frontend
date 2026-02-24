import { Component, OnInit, Inject, ViewChild, ViewContainerRef, ComponentRef, ComponentFactoryResolver } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from "@angular/material";
import { Type } from '@angular/compiler/src/core';

interface IParamsAlert {
  title: string,
  content?: string,
  buttonYes?: boolean|string,
  buttonNo?: boolean|string,
  disableClose?: boolean,
  component?: Type,
  containerStyle?: string
}

@Component({
  selector: 'alcohol-acceptance-alert-modal',
  templateUrl: './alert.component.html',
  styleUrls: ['./alert.component.css'],
})
export class AlertComponent implements OnInit {

  buttonYesName: string = "Ок";
  buttonNoName: string = "Отмена";

  constructor(
    public dialogRef: MatDialogRef<AlertComponent>,
    @Inject(MAT_DIALOG_DATA) public data: IParamsAlert
  ) { }

  ngOnInit() {
    this.dialogRef.disableClose = this.data.disableClose || false;
    if (typeof this.data.buttonYes === "string") {
      this.buttonYesName = this.data.buttonYes;
    }
    if (typeof this.data.buttonNo === "string") {
      this.buttonNoName = this.data.buttonNo;
    }
  }

}
