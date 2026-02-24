/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DebugElement } from '@angular/core';

import { PalletConsistComponent } from './pallet-consist.component';

describe('PalletConsistComponent', () => {
  let component: PalletConsistComponent;
  let fixture: ComponentFixture<PalletConsistComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PalletConsistComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PalletConsistComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
