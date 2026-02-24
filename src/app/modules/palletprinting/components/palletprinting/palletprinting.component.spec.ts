import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PalletprintingComponent } from './palletprinting.component';

describe('PalletprintingComponent', () => {
  let component: PalletprintingComponent;
  let fixture: ComponentFixture<PalletprintingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PalletprintingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PalletprintingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
