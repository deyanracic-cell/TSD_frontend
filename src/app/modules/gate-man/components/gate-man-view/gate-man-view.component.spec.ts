import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { GateManViewComponent } from './gate-man-view.component';

describe('GateManViewComponent', () => {
  let component: GateManViewComponent;
  let fixture: ComponentFixture<GateManViewComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ GateManViewComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GateManViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
