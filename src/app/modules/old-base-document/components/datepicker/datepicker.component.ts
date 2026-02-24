import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from "@angular/material/dialog";
import { DataPickerResult} from '../../models/ware';

@Component({
  selector: 'app-datepicker',
  templateUrl: './datepicker.component.html',
  styleUrls: ['./datepicker.component.scss']
})
export class DatepickerComponent implements OnInit {

  date: Date = null;

  constructor(
              private matDialogRef: MatDialogRef<DatepickerComponent>,
              @Inject(MAT_DIALOG_DATA) public data: any) {
  }

  ngOnInit() {}

  pickDate(event) {
    this.date = event.value;
  }

  close() {
    const result: DataPickerResult = {
      error: false,
      message: '',
      messageColor: 'green',
      shelfLife: this.date,
    };
    this.matDialogRef.close(result);
  }

  cancel(): void {
    this.matDialogRef.close(null);
  }
}
