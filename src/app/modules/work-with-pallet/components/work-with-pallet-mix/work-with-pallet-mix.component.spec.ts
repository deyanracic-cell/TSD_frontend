import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { WorkWithPalletMixComponent } from './work-with-pallet-mix.component';

describe('WorkWithPalletMixComponent', () => {
  let component: WorkWithPalletMixComponent;
  let fixture: ComponentFixture<WorkWithPalletMixComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ WorkWithPalletMixComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WorkWithPalletMixComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
