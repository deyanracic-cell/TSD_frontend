import { Component, OnInit } from '@angular/core';
import { MatDialogRef } from '@angular/material';

@Component({
  selector: 'app-reprint-confirm-modal',
  templateUrl: './reprint-confirm-modal.component.html',
  styleUrls: ['./reprint-confirm-modal.component.scss']
})
export class ReprintConfirmModalComponent implements OnInit {

  constructor(public dialogRef: MatDialogRef<ReprintConfirmModalComponent>) { }

  ngOnInit() {
  }

}
