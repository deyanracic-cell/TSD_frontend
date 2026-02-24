import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { WorkWithPalletMixContainerComponent } from './work-with-pallet-mix-container.component';

describe('WorkWithPalletMixContainerComponent', () => {
  let component: WorkWithPalletMixContainerComponent;
  let fixture: ComponentFixture<WorkWithPalletMixContainerComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ WorkWithPalletMixContainerComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WorkWithPalletMixContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
