import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { GateManComponent } from './gate-man.component';

describe('GateManComponent', () => {
  let component: GateManComponent;
  let fixture: ComponentFixture<GateManComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ GateManComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GateManComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
