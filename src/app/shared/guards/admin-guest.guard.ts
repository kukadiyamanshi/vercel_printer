import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AdminGuestGuard implements CanActivate {
  constructor(
    private router: Router
  ) { }
  canActivate() {
    try {
      let data;
      data = localStorage.getItem('adminToken');
      if (data && data !== "null") {
        // this.events.publish("user:login", true);
        this.router.navigate(['/admin/dashboard']);
        return false;
      }
    } catch (err) {
      // this.events.publish("user:logout", true);
      return true;
    }
    // this.events.publish("user:logout", true);
    return true;
  }

}
