import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { BoxManagementComponent } from './box-management.component';

describe('BoxManagementComponent', () => {
  let component: BoxManagementComponent;
  let fixture: ComponentFixture<BoxManagementComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ BoxManagementComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BoxManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
