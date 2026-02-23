import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoadsPage } from './loads.page';

describe('LoadsPage', () => {
  let component: LoadsPage;
  let fixture: ComponentFixture<LoadsPage>;

  beforeEach(async(() => {
    fixture = TestBed.createComponent(LoadsPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
