import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { NotAcceptedWaresComponent } from './not-accepted-wares.component';

describe('NotAcceptedWaresComponent', () => {
  let component: NotAcceptedWaresComponent;
  let fixture: ComponentFixture<NotAcceptedWaresComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ NotAcceptedWaresComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(NotAcceptedWaresComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
