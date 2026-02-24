import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { GateManActive2Component } from './gate-man-active-2.component';

describe('GateManActive2Component', () => {
  let component: GateManActive2Component;
  let fixture: ComponentFixture<GateManActive2Component>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ GateManActive2Component ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GateManActive2Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
