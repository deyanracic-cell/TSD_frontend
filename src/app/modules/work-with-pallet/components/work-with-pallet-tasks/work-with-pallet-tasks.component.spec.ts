import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { WorkWithPalletTasksComponent } from './work-with-pallet-tasks.component';

describe('WorkWithPalletTasksComponent', () => {
  let component: WorkWithPalletTasksComponent;
  let fixture: ComponentFixture<WorkWithPalletTasksComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ WorkWithPalletTasksComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WorkWithPalletTasksComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
