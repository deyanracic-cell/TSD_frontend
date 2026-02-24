import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DateSelectorMenuComponent } from './date-selector-menu.component';

describe('DateSelectorMenuComponent', () => {
  let component: DateSelectorMenuComponent;
  let fixture: ComponentFixture<DateSelectorMenuComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DateSelectorMenuComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DateSelectorMenuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should be created', () => {
    expect(component).toBeTruthy();
  });
});
