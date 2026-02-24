import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { MerchandiserControlLoginComponent } from './merchandiser-control-login.component';

describe('MerchandiserControlLoginComponent', () => {
  let component: MerchandiserControlLoginComponent;
  let fixture: ComponentFixture<MerchandiserControlLoginComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ MerchandiserControlLoginComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MerchandiserControlLoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
