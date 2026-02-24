import { Component, Inject, OnInit, ViewChild } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSelectionList } from '@angular/material/list';

@Component({
  selector: 'app-task-zones-dialog',
  templateUrl: './task-zones-dialog.component.html',
  styleUrls: ['./task-zones-dialog.component.css']
})
export class TaskZonesDialogComponent implements OnInit {

  @ViewChild('taskZonesSelection')
  taskZonesSelection: MatSelectionList;

  constructor(
    public dialogRef: MatDialogRef<TaskZonesDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
  ) { }

  ngOnInit() {
  }

  close(): void {
    if (this.taskZonesSelection.selectedOptions.selected.length) {
      this.dialogRef.close(this.taskZonesSelection.selectedOptions.selected);
    }
  }
}
