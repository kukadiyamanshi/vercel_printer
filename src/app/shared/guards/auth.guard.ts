import { Injectable } from "@angular/core";
import {
  CanActivate,
  Router,
} from "@angular/router";

@Injectable({
  providedIn: "root",
})
export class AuthGuard implements CanActivate {
  public logedInUser: any;
  constructor(
    private router: Router,
  ) { }
  canActivate() {
    if (localStorage.getItem('token')) {
      return true;
    }
    this.router.navigate(['/login']);
    return false;
  }
}
