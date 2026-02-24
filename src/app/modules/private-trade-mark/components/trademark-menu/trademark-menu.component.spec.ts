import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TrademarkMenuComponent } from './trademark-menu.component';

describe('TrademarkMenuComponent', () => {
  let component: TrademarkMenuComponent;
  let fixture: ComponentFixture<TrademarkMenuComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TrademarkMenuComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TrademarkMenuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should be created', () => {
    expect(component).toBeTruthy();
  });
});
