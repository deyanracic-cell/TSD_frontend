import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ParthersComponent } from './parthers.component';

describe('ParthersComponent', () => {
  let component: ParthersComponent;
  let fixture: ComponentFixture<ParthersComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ParthersComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ParthersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
