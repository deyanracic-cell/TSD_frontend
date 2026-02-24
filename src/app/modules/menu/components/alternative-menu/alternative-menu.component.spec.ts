import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AlternativeMenuComponent } from './alternative-menu.component';

describe('AlternativeMenuComponent', () => {
  let component: AlternativeMenuComponent;
  let fixture: ComponentFixture<AlternativeMenuComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AlternativeMenuComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AlternativeMenuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should be created', () => {
    expect(component).toBeTruthy();
  });
});
