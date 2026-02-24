import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { GateManInfoComponent } from './gate-man-info.component';

describe('GateManInfoComponent', () => {
  let component: GateManInfoComponent;
  let fixture: ComponentFixture<GateManInfoComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ GateManInfoComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GateManInfoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
