import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TrademarkDynamicsComponent } from './trademark-dynamics.component';

describe('TrademarkDynamicsComponent', () => {
  let component: TrademarkDynamicsComponent;
  let fixture: ComponentFixture<TrademarkDynamicsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TrademarkDynamicsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TrademarkDynamicsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should be created', () => {
    expect(component).toBeTruthy();
  });
});
