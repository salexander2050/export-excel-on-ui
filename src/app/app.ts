import { Component } from '@angular/core';
import { CustomerserviceComponent } from './customerservice/customerservice.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CustomerserviceComponent],
  template: '<app-customerservice />'
})
export class App {}
