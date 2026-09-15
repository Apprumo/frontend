import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { LayoutApp } from './compartilhado/layout/layout';

@Component({
  selector: 'app-raiz',
  imports: [RouterOutlet, LayoutApp],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {}
