import { Component, OnInit } from '@angular/core';
import { ShipmentControlStore } from '../../helpers/shipmentcontrol.store';
import { Router, ActivatedRoute } from '@angular/router';
import { Observable } from 'rxjs';
import { Parther } from '../../helpers/shipmentcontrol.models';
import { fromMobx } from '../../../../helpers/from-mobx';

@Component({
  selector: 'app-parthers',
  templateUrl: './parthers.component.html',
  styleUrls: ['./parthers.component.css']
})
export class ParthersComponent implements OnInit {

  parthers$: Observable<Parther[]>;
  
  constructor(
    private store: ShipmentControlStore,
    private router: Router,
    private route: ActivatedRoute,
  ) {
    this.parthers$ = fromMobx(() => store.parthers)
  }

  ngOnInit() {
    this.store.getParthers();
  }

}
