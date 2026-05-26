import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { CustomerserviceComponent } from './customerservice/customerservice.component';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CustomerserviceComponent, App],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render the customerservice page', async () => {
    const fixture = TestBed.createComponent(CustomerserviceComponent);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Customer export table');
    expect(compiled.querySelector('button[pbutton]') || compiled.querySelector('button')).toBeTruthy();
  });
});
