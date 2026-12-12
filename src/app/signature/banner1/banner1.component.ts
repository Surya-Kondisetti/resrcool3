import { Component } from '@angular/core';

@Component({
  selector: 'app-banner1',
  templateUrl: './banner1.component.html',
  styleUrls: ['./banner1.component.css']
})
export class Banner1Component {
  features = [
    { icon: 'assets/icons/01.png', label: 'No Sagging' },
    { icon: 'assets/icons/02.png', label: 'Back Support' },
    { icon: 'assets/icons/03.png', label: 'Spine Align' },
    { icon: 'assets/icons/04.png', label: 'Dual Feel' },
    { icon: 'assets/icons/05.png', label: 'Breathable' },
    { icon: 'assets/icons/06.png', label: 'No Turn' },
    { icon: 'assets/icons/07.png', label: 'Washable Zip' },
    { icon: 'assets/icons/08.png', label: 'Bug Lock' },
    { icon: 'assets/icons/09.png', label: 'Anti-Micro' },
  ];
}
