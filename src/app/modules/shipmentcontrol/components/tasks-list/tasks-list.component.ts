import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { TaskShipmentControl } from '../../helpers/shipmentcontrol.models';
import { TaskStatus } from 'app/models/task-status';
import { ShipmentControlStore } from '../../helpers/shipmentcontrol.store';
import { ActivatedRoute, Router } from '@angular/router';
import { fromMobx } from 'app/helpers/from-mobx';

@Component({
  selector: 'shipmentcontrol-tasks-list',
  templateUrl: './tasks-list.component.html',
  styleUrls: ['./tasks-list.component.css']
})
export class TasksListComponent implements OnInit {

  tasks$: Observable<TaskShipmentControl[]>
  statuses = TaskStatus;
  
  constructor(
    private store: ShipmentControlStore,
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

  openTask(task: TaskShipmentControl) {
    this.store.setActiveTask(task);
    this.router.navigate(['task'], {relativeTo: this.route.parent});
  }

  navigateDocs() {
    this.router.navigate(['docs'], {relativeTo: this.route.parent});
  }

}
