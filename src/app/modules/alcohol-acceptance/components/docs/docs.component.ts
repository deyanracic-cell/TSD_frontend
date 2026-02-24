import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';
import { AlcoholAcceptanceStore } from '../../helpers/alcohol-acceptance.store';
import { Observable, Subscription } from 'rxjs';
import { Docs, Task } from '../../helpers/alcohol-acceptance.models';
import { fromMobx } from 'app/helpers/from-mobx';

@Component({
  selector: 'alcohol-acceptance-docs',
  templateUrl: './docs.component.html',
  styleUrls: ['./docs.component.css']
})
export class DocsComponent implements OnInit, OnDestroy {

  docs$: Observable<Docs[]>;
  activeTask$: Observable<Task>
  subscriptions: Subscription[];
  
  constructor(
    private store: AlcoholAcceptanceStore,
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
