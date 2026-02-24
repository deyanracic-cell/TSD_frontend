import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { BarcodeScreenComponent } from './barcode-screen.component';

describe('BarcodeScreenComponent', () => {
  let component: BarcodeScreenComponent;
  let fixture: ComponentFixture<BarcodeScreenComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ BarcodeScreenComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BarcodeScreenComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should be created', () => {
    expect(component).toBeTruthy();
  });
});
