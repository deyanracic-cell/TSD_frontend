import { Component, OnInit, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from "@angular/material";
import * as moment from 'moment';

interface IParamsDatePicker {
  height?: string,
  width?: string,
  title?: string,
  check?: Function,
  default?: Date
}

@Component({
  selector: 'alcohol-acceptance-datepicker-modal',
  templateUrl: './datepicker.component.html',
  styleUrls: ['./datepicker.component.css'],
})
export class DatePickerComponent implements OnInit {

  private _date: Date;
  dateString: string = "";

  get date() {
    return this._date;
  }

  set date(date) {
    if (date instanceof Date) {
      this._date = date;
      this.dateString = moment(date).format("DD.MM.YYYY");
    }
  }

  // @ViewChild(MatDatepicker) datepicker: MatDatepicker<Date>;

  constructor(
    public dialogRef: MatDialogRef<DatePickerComponent>,
    @Inject(MAT_DIALOG_DATA) public data: IParamsDatePicker
  ) {
    !this.data.check && (this.data.check = () => true);
    this.data.default && (this.date = this.data.default);
  }

  inputDate(event) {
    let value = event.target.value;
    if(value && value.length > 10) value = value.slice(0, 10);
    if (value) {
      this.dateString = value.replace(/[^\d]/g, "").replace(
        /(\d{2})(\d{2})?(\d{4})?/i,
        (str, $1, $2, $3) => {
          let _date = str;
          if ($1) {
            if (parseInt($1) > 31) $1 = 31;
            _date = _date = `${$1}.`
          };
          if ($2) {
            if (parseInt($2) > 12) $2 = 12;
            _date += `${$2}.`
          };
          if ($3) {
            if (parseInt($3) > new Date().getFullYear()) $3 = new Date().getFullYear();
            else if (parseInt($3) < 1970) $3 = 1970;
            _date += $3
          };
          return _date;
        }
      );
      if (this.dateString.match(/\d{1,2}[\.\-\/]\d{1,2}[\.\-\/]\d{4}/)) {
        let [d, m, y] = this.dateString.split(/[\.\-\/]/);
        this.date = new Date(parseInt(y), parseInt(m) - 1, parseInt(d));
      }
      console.log(this.dateString)
    }
  }

  ngOnInit() {
    // console.log("DatePickerComponent", this.datepicker);
  }

}
