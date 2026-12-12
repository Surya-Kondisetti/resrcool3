import { Component } from '@angular/core';

@Component({
  selector: 'app-types',
  templateUrl: './types.component.html',
  styleUrls: ['./types.component.css']
})
export class TypesComponent {
  sofaTypes = [
    { name: 'TYPE1', category: 'SOFA' },
    { name: 'TYPE2', category: 'SOFA' },
    { name: 'TYPE3', category: 'SOFA' }
  ];
}
