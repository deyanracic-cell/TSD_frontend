import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TrademarkMainDataComponent } from './trademark-main-data.component';

describe('TrademarkMainDataComponent', () => {
  let component: TrademarkMainDataComponent;
  let fixture: ComponentFixture<TrademarkMainDataComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TrademarkMainDataComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TrademarkMainDataComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should be created', () => {
    expect(component).toBeTruthy();
  });
});
