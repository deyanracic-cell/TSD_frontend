import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-modal-calculator-actions',
  templateUrl: './modal-calculator-actions.component.html',
  styleUrls: ['./modal-calculator-actions.component.css']
})
export class ModalCalculatorActionsComponent implements OnInit {

  @Input() disabled: boolean;
  @Output() closeCalculator: EventEmitter<void> = new EventEmitter();
  @Output() close: EventEmitter<void> = new EventEmitter();

  constructor() { }

  ngOnInit() {
  }

}
