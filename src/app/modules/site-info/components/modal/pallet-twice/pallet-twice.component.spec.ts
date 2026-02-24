import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PalletTwiceComponent } from './pallet-twice.component';

describe('PalletTwiceComponent', () => {
  let component: PalletTwiceComponent;
  let fixture: ComponentFixture<PalletTwiceComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PalletTwiceComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PalletTwiceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
