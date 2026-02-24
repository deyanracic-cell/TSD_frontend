import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

@Component({
  selector: 'app-workers-tracking-top-navbar',
  template: `
    <ul id="tabs" class="nav nav-pills mb-2 mt-2" style="float: left" data-tabs="tabs">
      <li [class.active]="active === 'plan'">
        <a href="#/employees/plan" data-toggle="tab">
          <!--<i class="material-icons">event</i>-->
          <span class="glyphicon glyphicon-time"></span>
        </a>
      </li>
      <li [class.active]="active === 'table'">
        <a href="#/employees/table" data-toggle="tab">
          <span class="glyphicon glyphicon-calendar"></span>
          <!--<i class="material-icons">check_circle</i>-->
        </a>
      </li>
      <li [class.active]="active === 'current'">
        <a href="#/employees/current" data-toggle="tab">
          <span class="glyphicon glyphicon-map-marker"></span>
          <!--<i class="material-icons">location_searching</i>-->
        </a>
      </li>
      <li [class.active]="active === 'outsourcing'">
        <a href="#/employees/outsourcing" data-toggle="tab">
          <span class="glyphicon glyphicon-plus"></span>
          <!--<i class="material-icons">location_searching</i>-->
        </a>
      </li>
      <li [class.active]="active === 'part-time'">
        <a href="#/employees/part-time" data-toggle="tab">
          <span class="glyphicon glyphicon-user"></span>
        </a>
      </li>
    </ul>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkersTrackingTopNavbarComponent {
  @Input() active = '';
}
