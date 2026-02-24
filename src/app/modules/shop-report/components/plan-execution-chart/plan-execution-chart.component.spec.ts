import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PlanExecutionChartComponent } from './plan-execution-chart.component';

describe('PlanExecutionChartComponent', () => {
  let component: PlanExecutionChartComponent;
  let fixture: ComponentFixture<PlanExecutionChartComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PlanExecutionChartComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PlanExecutionChartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should be created', () => {
    expect(component).toBeTruthy();
  });
});
