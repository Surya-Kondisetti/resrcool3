import { Component } from '@angular/core';

@Component({
  selector: 'app-pillow-section',
  templateUrl: './pillow-section.component.html',
  styleUrls: ['./pillow-section.component.css']
})
export class PillowSectionComponent {
  features = ['FEATURE 1', 'FEATURE 1', 'FEATURE 1', 'FEATURE 1'];
  pillowTypes = [
    { name: 'GRAVITY', category: 'TYPE PILLOWS' },
    { name: 'COOL', category: 'TYPE PILLOWS' },
    { name: 'SOFTY', category: 'TYPE PILLOWS' }
  ];
  sofaTypes = [
    { name: 'Memory', category: 'type pillows' },
    { name: 'Fiber', category: 'type pillows' },
    { name: 'Foam', category: 'type pillows' },
    { name: 'Contour', category: 'type pillows' }
  ];
}
