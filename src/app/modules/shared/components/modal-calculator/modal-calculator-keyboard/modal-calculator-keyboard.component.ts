import { Component, OnInit, Output, Input, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-modal-calculator-keyboard',
  templateUrl: './modal-calculator-keyboard.component.html',
  styleUrls: ['./modal-calculator-keyboard.component.css']
})
export class ModalCalculatorKeyboardComponent implements OnInit {

  @Input() float: boolean;
  @Output() calcInputValue: EventEmitter<string> = new EventEmitter();
  @Output() clearInputValue: EventEmitter<void> = new EventEmitter();
  @Output() calculateValue: EventEmitter<void> = new EventEmitter();

  constructor() { }

  ngOnInit() {
  }

}
