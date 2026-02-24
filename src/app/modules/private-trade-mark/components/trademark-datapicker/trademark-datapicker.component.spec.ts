import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TrademarkDatapickerComponent } from './trademark-datapicker.component';

describe('TrademarkDatapickerComponent', () => {
  let component: TrademarkDatapickerComponent;
  let fixture: ComponentFixture<TrademarkDatapickerComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TrademarkDatapickerComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TrademarkDatapickerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should be created', () => {
    expect(component).toBeTruthy();
  });
});
