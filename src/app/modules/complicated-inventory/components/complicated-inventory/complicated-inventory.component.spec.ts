import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ComplicatedInventoryComponent } from './complicated-inventory.component';

describe('ComplicatedInventoryComponent', () => {
  let component: ComplicatedInventoryComponent;
  let fixture: ComponentFixture<ComplicatedInventoryComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ComplicatedInventoryComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ComplicatedInventoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should be created', () => {
    expect(component).toBeTruthy();
  });
});
