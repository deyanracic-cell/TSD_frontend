import { Component, OnInit } from '@angular/core';
import { MatDialogRef } from "@angular/material";

@Component({
  selector: 'app-modal-win',
  templateUrl: './modal-win.component.html',
  styleUrls: ['./modal-win.component.scss']
})
export class ModalWinComponent implements OnInit {

  title:string = "";
  content:string = "";
  buttonNone: boolean = false;

  constructor(
    public dialogRef: MatDialogRef<ModalWinComponent>
  ) {}

  ngOnInit() {}

}
