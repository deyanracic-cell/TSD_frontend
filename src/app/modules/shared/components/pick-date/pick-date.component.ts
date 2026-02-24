import {Component, Inject, OnInit, ViewEncapsulation} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from "@angular/material";
import {FormBuilder, FormGroup} from "@angular/forms";

@Component({
  selector: 'app-pick-date',
  templateUrl: './pick-date.component.html',
  styleUrls: ['./pick-date.component.css'],
  encapsulation: ViewEncapsulation.Emulated
})
export class PickDateComponent implements OnInit {
  public title: string;
  public form_date: FormGroup;
  constructor(
    public dialogRef: MatDialogRef<PickDateComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private fb: FormBuilder
  ) { }

  ngOnInit() {
    this.form_date = this.fb.group({
      day: '',
      month: '',
      year: ''
    })
  }

  onNoClick(): void {
    this.dialogRef.close();
  }

  public make_standart_data():string {
    return ('20' + this.form_date.value.year).slice(-4) + '-' + ('0' + this.form_date.value.month).slice(-2)
      + '-' + ('0' + this.form_date.value.day).slice(-2);
  }

}
