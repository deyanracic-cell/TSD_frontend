import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PickingGoodsCompleteTaskComponent } from './complete-task.component';

describe('CompleteTaskComponent', () => {
  let component: PickingGoodsCompleteTaskComponent;
  let fixture: ComponentFixture<PickingGoodsCompleteTaskComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PickingGoodsCompleteTaskComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PickingGoodsCompleteTaskComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
