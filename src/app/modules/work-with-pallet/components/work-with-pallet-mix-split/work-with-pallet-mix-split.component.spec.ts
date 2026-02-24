import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { WorkWithPalletMixSplitComponent } from './work-with-pallet-mix-split.component';

describe('WorkWithPalletMixSplitComponent', () => {
  let component: WorkWithPalletMixSplitComponent;
  let fixture: ComponentFixture<WorkWithPalletMixSplitComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ WorkWithPalletMixSplitComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WorkWithPalletMixSplitComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
