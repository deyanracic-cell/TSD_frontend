import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-modal-calculator-title',
  templateUrl: './modal-calculator-title.component.html',
  styleUrls: ['./modal-calculator-title.component.css']
})
export class ModalCalculatorTitleComponent implements OnInit {

  @Input() title: string;

  constructor() { }

  ngOnInit() {
  }

}
