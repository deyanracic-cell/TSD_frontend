import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SoftChecksComponent } from './soft-checks.component';

describe('SoftChecksComponent', () => {
  let component: SoftChecksComponent;
  let fixture: ComponentFixture<SoftChecksComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SoftChecksComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SoftChecksComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should be created', () => {
    expect(component).toBeTruthy();
  });
});
