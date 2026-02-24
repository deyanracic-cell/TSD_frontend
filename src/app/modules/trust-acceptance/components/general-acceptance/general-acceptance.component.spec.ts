import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { GeneralAcceptanceComponent } from './general-acceptance.component';

describe('GeneralAcceptanceComponent', () => {
  let component: GeneralAcceptanceComponent;
  let fixture: ComponentFixture<GeneralAcceptanceComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ GeneralAcceptanceComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GeneralAcceptanceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
