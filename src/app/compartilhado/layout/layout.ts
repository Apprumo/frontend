import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-layout',
  imports: [RouterLink],
  templateUrl: './layout.html',
  host: { class: 'flex min-h-full flex-col' },
})
export class LayoutApp {}
