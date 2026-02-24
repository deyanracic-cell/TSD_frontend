import { async, ComponentFixture, TestBed } from "@angular/core/testing";

import { WorkshopReleaseProductComponent } from "./workshop-release.component";

describe("WorkshopReleaseProductComponent", () => {
  let component: WorkshopSelectProductComponent;
  let fixture: ComponentFixture<WorkshopSelectProductComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [WorkshopReleaseProductComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WorkshopReleaseProductComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it("should create", () => {
    expect(component).toBeTruthy();
  });
});
