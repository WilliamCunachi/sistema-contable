import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,           // <-- standalone
  imports: [RouterModule],    // <-- módulos que usa este componente
  templateUrl: './app.html',
})
export class AppComponent {}
