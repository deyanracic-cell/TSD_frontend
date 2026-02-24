import { async, ComponentFixture, TestBed } from "@angular/core/testing";

import { WorkshopSelectProductComponent } from "./workshop-selectproduct.component";

describe("WorkshopSelectProductComponent", () => {
  let component: WorkshopSelectProductComponent;
  let fixture: ComponentFixture<WorkshopSelectProductComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [WorkshopSelectProductComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WorkshopSelectProductComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it("should create", () => {
    expect(component).toBeTruthy();
  });
});
