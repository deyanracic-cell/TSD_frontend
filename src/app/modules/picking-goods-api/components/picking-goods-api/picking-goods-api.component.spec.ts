import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PickingGoodsApiComponent } from './picking-goods-api.component';

describe('PickingGoodsApiComponent', () => {
  let component: PickingGoodsApiComponent;
  let fixture: ComponentFixture<PickingGoodsApiComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PickingGoodsApiComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PickingGoodsApiComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
