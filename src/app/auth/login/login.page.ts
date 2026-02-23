import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

import { AuthService } from 'src/app/services/auth.service';
@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
})
export class LoginPage implements OnInit {
  login = { username: '', password: '' };
  submitted = false;

  constructor(
    private router: Router,
    private authService: AuthService
  ) {
  }

  ngOnInit() {
  }


  onLogin(form){
    this.submitted = true;
    if (form.valid) {
      this.authService.login(this.login);
    }
  }

  async configuration() {
    await this.router.navigate(['/dashboard']);
  }
}
