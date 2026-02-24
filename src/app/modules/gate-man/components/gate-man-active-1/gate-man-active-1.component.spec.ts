import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { GateManActive1Component } from './gate-man-active-1.component';

describe('GateManActive1Component', () => {
  let component: GateManActive1Component;
  let fixture: ComponentFixture<GateManActive1Component>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ GateManActive1Component ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GateManActive1Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
