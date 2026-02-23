import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AdminAuthGuard implements CanActivate {
  constructor(
    private router: Router
  ) { }
  canActivate() {
    try {
      const data = localStorage.getItem("adminToken");
      if (data && data !== "null") {
        // this.events.publish("user:login", true);
        return true;
      }
    } catch (err) {
      // this.events.publish("user:logout", true);
      this.router.navigateByUrl("/admin/login");
      return false;
    }
    // this.events.publish("user:logout", true);
    this.router.navigateByUrl("/admin/login");
    return false;
    // return true;
  }

}
