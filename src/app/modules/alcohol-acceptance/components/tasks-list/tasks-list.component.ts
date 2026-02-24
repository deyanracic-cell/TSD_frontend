import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { Task } from '../../helpers/alcohol-acceptance.models';
import { TaskStatus } from 'app/models/task-status';
import { AlcoholAcceptanceStore } from '../../helpers/alcohol-acceptance.store';
import { ActivatedRoute, Router } from '@angular/router';
import { fromMobx } from 'app/helpers/from-mobx';

@Component({
  selector: 'alcohol-acceptance-tasks-list',
  templateUrl: './tasks-list.component.html',
  styleUrls: ['./tasks-list.component.css']
})
export class TasksListComponent implements OnInit {

  tasks$: Observable<Task[]>
  statuses = TaskStatus;
  
  constructor(
    private store: AlcoholAcceptanceStore,
    private route: ActivatedRoute,
    private router: Router,
  ) { 
    this.tasks$ = fromMobx(() => store.tasks);
  }

  ngOnInit() {
    this.route.queryParams.subscribe(
      ({ isLoadTask }) => !isLoadTask && this.store.getTasks()
    )
  }

  openTask(task: Task) {
    this.store.setActiveTask(task);
    this.router.navigate(['task'], {relativeTo: this.route.parent});
  }

  navigateDocs() {
    this.router.navigate(['docs'], {relativeTo: this.route.parent});
  }

}
