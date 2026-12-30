import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Password } from './components/password/password';
import { BirthdayHome } from './components/birthday-home/birthday-home';
@Component({
  selector: 'app-root',
  imports: [RouterOutlet,Password, BirthdayHome],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('birthday-surprise');

}
