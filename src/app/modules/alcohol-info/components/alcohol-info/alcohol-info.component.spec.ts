import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AlcoholInfoComponent } from './alcohol-info.component';

describe('AlcoholInfoComponent', () => {
  let component: AlcoholInfoComponent;
  let fixture: ComponentFixture<AlcoholInfoComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AlcoholInfoComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AlcoholInfoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
