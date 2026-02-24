import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ReplenishmentTasksComponent } from './replenishment-tasks.component';

describe('ReplenishmentTasksComponent', () => {
  let component: ReplenishmentTasksComponent;
  let fixture: ComponentFixture<ReplenishmentTasksComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ReplenishmentTasksComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ReplenishmentTasksComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
