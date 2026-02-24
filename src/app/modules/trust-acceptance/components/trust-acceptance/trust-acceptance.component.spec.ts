import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TrustAcceptanceComponent } from './trust-acceptance.component';

describe('TrustAcceptanceComponent', () => {
  let component: TrustAcceptanceComponent;
  let fixture: ComponentFixture<TrustAcceptanceComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TrustAcceptanceComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TrustAcceptanceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
