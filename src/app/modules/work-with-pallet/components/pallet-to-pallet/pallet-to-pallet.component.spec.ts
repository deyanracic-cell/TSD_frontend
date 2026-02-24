/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DebugElement } from '@angular/core';

import { WorkWithPalletPalletToPalletComponent } from './pallet-to-pallet.component';

describe('PalletToPalletComponent', () => {
  let component: WorkWithPalletPalletToPalletComponent;
  let fixture: ComponentFixture<WorkWithPalletPalletToPalletComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ WorkWithPalletPalletToPalletComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WorkWithPalletPalletToPalletComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
