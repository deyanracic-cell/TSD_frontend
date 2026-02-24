import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SiteAndPalletComponent } from './site-and-pallet.component';

describe('SiteAndPalletComponent', () => {
  let component: SiteAndPalletComponent;
  let fixture: ComponentFixture<SiteAndPalletComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SiteAndPalletComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SiteAndPalletComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should be created', () => {
    expect(component).toBeTruthy();
  });
});
