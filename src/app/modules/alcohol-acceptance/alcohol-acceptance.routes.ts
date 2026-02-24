import { Route } from "@angular/router";
import { RootComponent } from "./components/root/root.component";
import { TasksListComponent } from "./components/tasks-list/tasks-list.component";
import { DocsComponent } from "./components/docs/docs.component";
import { TaskComponent } from "./components/task/task.component";

export const AlcoholAcceptanceRoutes: Route[] = [
  {
    path: '',
    component: RootComponent,
    children: [
      {
        path: 'tasks',
        component: TasksListComponent,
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
