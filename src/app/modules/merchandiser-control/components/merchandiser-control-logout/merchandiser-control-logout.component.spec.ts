import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { MerchandiserControlLogoutComponent } from './merchandiser-control-logout.component';

describe('MerchandiserControlLogoutComponent', () => {
  let component: MerchandiserControlLogoutComponent;
  let fixture: ComponentFixture<MerchandiserControlLogoutComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ MerchandiserControlLogoutComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MerchandiserControlLogoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
