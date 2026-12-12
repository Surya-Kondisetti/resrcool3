import { Component } from '@angular/core';

@Component({
  selector: 'app-mattees',
  templateUrl: './mattees.component.html',
  styleUrls: ['./mattees.component.css']
})
export class MatteesComponent {
  mattresses = [
    { title: 'SPAIN RELIEF', subtitle: 'MATTRESS' },
    { title: 'COOL SLEEP', subtitle: 'MATTRESS' },
    { title: 'SPAIN GRAVITY', subtitle: 'MATTRESS' }
  ];
}
