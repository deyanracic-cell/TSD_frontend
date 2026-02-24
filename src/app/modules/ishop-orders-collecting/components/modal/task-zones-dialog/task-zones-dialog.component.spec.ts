import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TaskZonesDialogComponent } from './task-zones-dialog.component';

describe('TaskZonesDialogComponent', () => {
  let component: TaskZonesDialogComponent;
  let fixture: ComponentFixture<TaskZonesDialogComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TaskZonesDialogComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TaskZonesDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
