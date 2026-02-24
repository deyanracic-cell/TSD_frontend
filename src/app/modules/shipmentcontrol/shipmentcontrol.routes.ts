import { Route } from "@angular/router";
import { RootComponent } from "./components/root/root.component";
import { TasksListComponent } from "./components/tasks-list/tasks-list.component";
import { DocsComponent } from "./components/docs/docs.component";
import { ParthersComponent } from "./components/parthers/parthers.component";
import { TaskComponent } from "./components/task/task.component";

export const ShipmentControlRoutes: Route[] = [
  {
    path: '',
    component: RootComponent,
    children: [
      {
        path: 'tasks',
        component: TasksListComponent,
      },
      {
        path: 'parthers',
        component: ParthersComponent,
      },
      {
        path: 'docs',
        component: DocsComponent,
      },
      {
        path: 'task',
        component: TaskComponent,
      },
    ]
  },
];
