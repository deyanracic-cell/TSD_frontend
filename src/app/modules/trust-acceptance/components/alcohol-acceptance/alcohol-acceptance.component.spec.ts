import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AlcoholAcceptanceComponent } from './alcohol-acceptance.component';

describe('AlcoholAcceptanceComponent', () => {
  let component: AlcoholAcceptanceComponent;
  let fixture: ComponentFixture<AlcoholAcceptanceComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AlcoholAcceptanceComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AlcoholAcceptanceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
