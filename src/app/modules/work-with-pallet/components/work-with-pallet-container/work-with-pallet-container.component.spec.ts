import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { WorkWithPalletContainerComponent } from './work-with-pallet-container.component';

describe('WorkWithPalletContainerComponent', () => {
  let component: WorkWithPalletContainerComponent;
  let fixture: ComponentFixture<WorkWithPalletContainerComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ WorkWithPalletContainerComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WorkWithPalletContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
