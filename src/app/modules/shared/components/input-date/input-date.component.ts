import {Component, EventEmitter, Input, OnInit, Output} from '@angular/core';
import {ControlValueAccessor, FormBuilder, FormControl, FormGroup, Validator, Validators} from "@angular/forms";
import {validate} from "codelyzer/walkerFactory/walkerFn";

@Component({
  selector: 'app-input-date',
  templateUrl: './input-date.component.html',
  styleUrls: ['./input-date.component.css']
})
export class InputDateComponent implements OnInit, ControlValueAccessor, Validator{
  dateForm: FormGroup;
  public formatted_date: string = '__.__.____';
  public valid_date: boolean = false;
  private standart_date:string = '';
  @Output()
  private _date = new EventEmitter();
  @Input('inserted_date')
  set inserted_date(value: any) {
    if(value && !this.valid_date) {
      this.createForm();
      let val = value.split('-')[2]+'.'+value.split('-')[1]+'.'+value.split('-')[0];
      this.dateForm.value.form_date = val;
      this.formatted_date = val;
      this.valid_date = true;
    }
  }
  constructor(private fb: FormBuilder) {
  }
  ngOnInit() {
    if (!this.dateForm) {
      this.createForm()
    }
  }

  private createForm() {
    this.dateForm = this.fb.group({
      form_date: ['']
    });
    // this.dateForm.validator = this.validatorFunction(this.dateForm.value);
  }

  // private validatorFunction(c: FormControl) {
  //    return this.valid_date ? null : {jsonParseError: {valid: false}}
  // }


  public changeFunction(event) {
    this.valid_date = false;
    let mask = "__.__.____";
    let val = event.target.value.replace(/[^0-9]/g, "");
    this.standart_date = (val.split('').length == 8) ? val.slice(-4) + '-' + val.slice(2,4) + '-' + val.slice(0,2) : "";
    if(event.keyCode === 8 && val.length > 0) {
      val = val.slice(0, val.length - 1)
    }
    val = val.slice(0,4).replace(/[0-9]{2}/ig, "$&.") + val.slice(4);
    val = (val + mask.slice(val.length)).slice(0, mask.length);
    event.target.value = val;
    console.log(val);
    // event.target.value = val;
    this.dateForm.value.form_date = val;
    if (this.standart_date) {
      console.log(this.standart_date);
      if (Object.prototype.toString.call(new Date(this.standart_date)) === "[object Date]") {
        if (!isNaN(new Date(this.standart_date).getTime())) {
          this.valid_date = true;
          this._date.emit(this.standart_date)
        }
      }
    }
  }
  private propagateChange = (_: any) => {};

  public writeValue(name: string) {
    if (name) {
      // console.log('name', name)
    }
  }

  public registerOnChange(fn: any) {
    this.propagateChange = fn;
  }
  public registerOnTouched() { }

  public validate(c: FormControl) {
    return (this.valid_date) ? null : {
      jsonParseError: {
        valid: false,
      }
    }
  }

  public clearInput() {
    console.log(this.dateForm.value.form_date);
    this.dateForm.value.form_date = "__.__.____";
    this._date.emit('');
  }

}
