import { Component } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Events } from './services/events';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs/operators';
import { UtilService } from './services/util.service';
@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
})
export class AppComponent {
  private timeoutId: any;
  private timeoutMillis = 10 * 60 * 1000;

  constructor(
    private translate: TranslateService,
    private router: Router,
    public events: Events,
    private utilService: UtilService) {
    this.changeLanguage();
    this.listenLanguageChanged();
    if (localStorage.getItem('forceLogin') === 'true') {
      this.utilService.logout();
    }

    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        if (event.url === '/login') {
          this.stopTracking();
        } else if (localStorage.getItem('token')) {
          this.startTracking();
        }
      });
  }

  private startTracking() {
    this.addEventListeners();
    this.resetTimer();
  }

  private stopTracking() {
    this.removeEventListeners();
    clearTimeout(this.timeoutId);
  }

  private addEventListeners() {
    window.addEventListener('mousemove', this.resetTimer);
    window.addEventListener('mousedown', this.resetTimer);
    window.addEventListener('keypress', this.resetTimer);
    window.addEventListener('touchstart', this.resetTimer);
    window.addEventListener('click', this.resetTimer);
  }

  private removeEventListeners() {
    window.removeEventListener('mousemove', this.resetTimer);
    window.removeEventListener('mousedown', this.resetTimer);
    window.removeEventListener('keypress', this.resetTimer);
    window.removeEventListener('touchstart', this.resetTimer);
    window.removeEventListener('click', this.resetTimer);
  }

  private resetTimer = () => {
    clearTimeout(this.timeoutId);
    if (!localStorage.getItem('token')) return;

    this.timeoutId = setTimeout(() => {
      this.utilService.logout();
    }, this.timeoutMillis);
  };

  changeLanguage() {
    this.translate.setDefaultLang('en');
    if (localStorage.getItem('language')) {
      this.translate.use(localStorage.getItem('language') as string);
    }
  }

  listenLanguageChanged() {
    this.events.subscribe("language:changed", (resp) => {
      this.changeLanguage();
    });
  }
}
