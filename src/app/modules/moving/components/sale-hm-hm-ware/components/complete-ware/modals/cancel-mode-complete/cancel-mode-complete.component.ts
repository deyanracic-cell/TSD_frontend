import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from "@angular/router";
import { MatDialogRef } from "@angular/material/dialog";

@Component({
  selector: 'app-cancel-mode-complete',
  templateUrl: './cancel-mode-complete.component.html',
  styleUrls: ['./cancel-mode-complete.component.scss']
})
export class CancelModeCompleteComponent implements OnInit {

  constructor(private dialogRef: MatDialogRef<CancelModeCompleteComponent>) { }

  ngOnInit() {
  }

  complete() {
    this.dialogRef.close();
  }

}
