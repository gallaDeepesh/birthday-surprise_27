import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Password } from './components/password/password';
@Component({
  selector: 'app-root',
  imports: [RouterOutlet,Password],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('birthday-surprise');

}
