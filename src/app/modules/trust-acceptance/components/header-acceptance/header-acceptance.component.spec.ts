import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { HeaderAcceptanceComponent } from './header-acceptance.component';

describe('HeaderAcceptanceComponent', () => {
  let component: HeaderAcceptanceComponent;
  let fixture: ComponentFixture<HeaderAcceptanceComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ HeaderAcceptanceComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(HeaderAcceptanceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
