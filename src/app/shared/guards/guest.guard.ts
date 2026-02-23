import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class GuestGuard implements CanActivate {
  constructor(
    private router: Router,
  ) { }
  async canActivate() {
    let token = localStorage.getItem('token');

    if (token) {
      this.router.navigate(['/dashboard']);
      return false;
    }
    return true;
  }
}
