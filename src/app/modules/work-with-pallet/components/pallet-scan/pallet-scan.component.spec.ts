/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DebugElement } from '@angular/core';

import { WorkWithPalletPalletScanComponent } from './pallet-scan.component';

describe('WorkWithPalletPalletScanComponent', () => {
  let component: WorkWithPalletPalletScanComponent;
  let fixture: ComponentFixture<WorkWithPalletPalletScanComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ WorkWithPalletPalletScanComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WorkWithPalletPalletScanComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
