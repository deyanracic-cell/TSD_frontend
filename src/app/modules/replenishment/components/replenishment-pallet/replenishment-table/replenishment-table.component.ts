import { Component, Input, OnInit } from '@angular/core';
import { ReplenishmentWare } from '../../../models/replenishment.models';
import { ReplenishmentAction } from '../../../models/enums';

@Component({
  selector: 'app-replenishment-table',
  templateUrl: './replenishment-table.component.html',
  styleUrls: ['./replenishment-table.component.css']
})
export class ReplenishmentTableComponent implements OnInit {

  @Input() arrWares: ReplenishmentWare[];
  @Input() openWareActions: Function;
  @Input() handleMessage: MessageHandler;

  constructor() { }

  get taskWares() {
    return this.arrWares.filter(ware => ware.rest && (!ware.action || ware.action === 'REPLENISH'));
  }

  get otherWares() {
    return this.arrWares.filter(ware => !ware.rest || (ware.action && ware.action !== 'REPLENISH'));
  }

  ngOnInit() {
  }

  trClasses (ware: ReplenishmentWare, part: 'task'|'other' = 'task'): Object {
    return part === 'task' ? {
      'custom-mat-background-primary': !ware.replenish && ware.rest && !ware.emergency,
      'custom-mat-background-accent': !ware.rest && ware.replenish,
      'custom-mat-background-amber': ware.replenish && ware.rest,
      'custom-mat-background-warn': ware.emergency && !ware.replenish,
      'rest-cart': ware.restCart
    } : {
      'custom-mat-background-accent': !ware.rest && ware.replenish,
      'custom-mat-background-amber': (ware.replenish && ware.rest) || (ware.action && ware.action !== ReplenishmentAction.replenish),
      'rest-cart': ware.restCart
    }
  }


}
