import { Component, OnInit } from '@angular/core';
import { ProductService } from './service/product.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
  title = 'restcool';
  loaded = false;

  ngOnInit() {
    setTimeout(() => this.loaded = true, 3500);
  }
}
