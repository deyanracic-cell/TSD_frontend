import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'app-replenishment-item',
  templateUrl: './replenishment-item.component.html',
  styleUrls: ['./replenishment-item.component.css']
})
export class ReplenishmentItemComponent implements OnInit {

  @Input() scannedWare: Object;
  @Input() scannedSite: Object;
  @Input() scannedPallet: Object;
  @Input() calcAmount: number;
  @Output() nullify = new EventEmitter();

  constructor() { }

  ngOnInit() {
  }

}
