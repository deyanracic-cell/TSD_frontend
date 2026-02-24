import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SetDateModuleComponent } from './set-date-module.component';

describe('SetDateModuleComponent', () => {
  let component: SetDateModuleComponent;
  let fixture: ComponentFixture<SetDateModuleComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SetDateModuleComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SetDateModuleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
