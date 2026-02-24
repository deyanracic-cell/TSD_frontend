import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SystemMessageFormationComponent } from './system-message-formation.component';

describe('SystemMessageFormationComponent', () => {
  let component: SystemMessageFormationComponent;
  let fixture: ComponentFixture<SystemMessageFormationComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SystemMessageFormationComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SystemMessageFormationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
