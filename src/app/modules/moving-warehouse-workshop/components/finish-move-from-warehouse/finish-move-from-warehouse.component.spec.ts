import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FinishMoveFromWarehouseComponent } from './finish-move-from-warehouse.component';

describe('FinishMoveFromWarehouseComponent', () => {
  let component: FinishMoveFromWarehouseComponent;
  let fixture: ComponentFixture<FinishMoveFromWarehouseComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FinishMoveFromWarehouseComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FinishMoveFromWarehouseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
