import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import {CalculatorInput} from "../modal-calculator-helpers";

@Component({
  selector: 'app-modal-calculator-input',
  templateUrl: './modal-calculator-input.component.html',
  styleUrls: ['./modal-calculator-input.component.css']
})
export class ModalCalculatorInputComponent implements OnInit {

  @Input() appearance: 'fill'|'outline'|'legacy'|'standart'|string = 'fill';
  @Input() calculatorInput: CalculatorInput;

  constructor() { }

  ngOnInit() {
  }

}
