import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';
import { ShipmentControlStore } from '../../helpers/shipmentcontrol.store';
import { Observable, Subscription } from 'rxjs';
import { Docs, TaskShipmentControl } from '../../helpers/shipmentcontrol.models';
import { fromMobx } from 'app/helpers/from-mobx';

@Component({
  selector: 'shipmentcontrol-docs',
  templateUrl: './docs.component.html',
  styleUrls: ['./docs.component.css']
})
export class DocsComponent implements OnInit, OnDestroy {

  docs$: Observable<Docs[]>;
  activeTask$: Observable<TaskShipmentControl>
  subscriptions: Subscription[];
  
  constructor(
    private store: ShipmentControlStore,
    private router: Router,
    private route: ActivatedRoute,
    private location: Location
  ) {
    this.docs$ = fromMobx(() => store.docs);
    this.activeTask$ = fromMobx(() => store.activeTask)
  }

  ngOnInit() {
    this.route.queryParams.subscribe(() => this.store.getDocs());
  }

  ngOnDestroy() {
    this.subscriptions && this.subscriptions.forEach(s => s.unsubscribe());
  }

  get tasksLen() {
    return this.store.tasksLen;
  }

  createTask() {
    this.store.createTask().subscribe(
      () => this.router.navigate(
        ['task'],  {relativeTo: this.route.parent}
      )
    )
  }

  toggleDoc(doc:Docs) {
    doc.toggle();
  }

  goBack() {
    this.location.back();
  }

}
