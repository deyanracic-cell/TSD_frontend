import { Component, OnInit, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from "@angular/material";
import * as moment from 'moment';

interface IParamsDatePicker {
  height?: string,
  width?: string,
  title?: string,
  check?: Function,
  default?: Date,
  buttonYes?: boolean|string,
  buttonNo?: boolean|string,
  disableClose?: boolean,
}

const defaultData = {
  check: () => true,
  buttonYes: "Ок",
  buttonNo: "Отмена",
  disableClose: false,
}

@Component({
  selector: 'box-management-datepicker-modal',
  templateUrl: './datepicker.component.html',
  styleUrls: ['./datepicker.component.css']
})
export class DatePickerComponent implements OnInit {

  private _date: Date;
  dateString: string = "";
  buttonYesName: string = "Ок";
  buttonNoName: string = "Отмена";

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
  ) {}

  inputDate(event) {
    let value = event.target.value;
    if(value && value.length > 10) value = value.slice(0, 10);
    this._date = null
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
    }
    console.log("check", this.date, this._date, this.data.check(this.date))
  }

  ngOnInit() {
    this.data = Object.assign(defaultData, this.data)
    this.data.default && (this.date = this.data.default);

    this.dialogRef.disableClose = this.data.disableClose || false;
    if (typeof this.data.buttonYes === "string") {
      this.buttonYesName = this.data.buttonYes;
    }
    if (typeof this.data.buttonNo === "string") {
      this.buttonNoName = this.data.buttonNo;
    }
  }
}
