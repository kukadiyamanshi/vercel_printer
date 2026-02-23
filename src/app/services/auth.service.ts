import { Injectable } from '@angular/core';
import { UtilService } from './util.service';
import { CommonService } from './common.service';
import { Router } from '@angular/router';
import * as _ from 'lodash';
import { Events } from './events';
import { TranslateService } from '@ngx-translate/core';
import { Storage } from '@ionic/storage';
import { StageLocationService } from './stageLocation.service';
@Injectable({
  providedIn: 'root'
})
export class AuthService {
  public isCallingApi!: boolean;
  constructor(
    public router: Router,
    public utilService: UtilService,
    public events: Events,
    private storage: Storage,
    private translateService: TranslateService,
    public commonService: CommonService,
    public stageService: StageLocationService) { }

  public login(data: any) {
    this.translateService.get(['COMMON.VERIFYING_LOGIN', 'COMMON.LOGIN_DONE', 'COMMON.INVALID_LOGIN']).subscribe((languageRes: any) => {
      this.utilService.showLoading(languageRes['COMMON.VERIFYING_LOGIN']).then(res => {
        this.commonService.post('/login', data).subscribe((res: any) => {
          this.utilService.dismissLoading();
          if (res.success === true) {
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('userDetail', JSON.stringify(res.data.user));
            if (res.data.user.Picker == 2) {
              this.loginInsertPick(res.data.user)
            } else if (res.data.user.Supervisor == 2 && res.data.user.Loading_Supervisor == 2) {
              this.loginInsertSup(res.data.user)
            } else if (res.data.user.Loading_Supervisor == 2) {
              this.loginInsertLoadingSup(res.data.user)
            } else if (res.data.user.Supervisor == 2) {
              this.loginInsertSup(res.data.user)
            } else {
              this.loginInsertSec(res.data.user)
            }
            this.router.navigate(['/dashboard']);
            this.utilService.showToastSucccess(languageRes['COMMON.LOGIN_DONE']);
          } else {
            this.utilService.showToastError(res.message);
          }
        }, error => {
          this.utilService.dismissLoading();
          if (error.error && error.error.message === 'Unauthorised') {
            this.utilService.showToast(languageRes['COMMON.INVALID_LOGIN']);
          } else {
            this.utilService.showErrorCall(error);
          }
        });
      });
    });
  }

  loginInsertPick(value) {
    const params = {
      userid: value.Supervisor_Id,
    };
    this.stageService.loginInsertPick(params).subscribe((res) => {
      if (res.success == true) {
      } else {
        this.utilService.showToastError('Something went wrong');
      }
    });
  }

  loginInsertSup(value) {
    const params = {
      userid: value.Supervisor_Id,
    };
    this.stageService.loginInsertSup(params).subscribe((res) => {
      if (res.success == true) {
      } else {
        this.utilService.showToastError('Something went wrong');
      }
    });
  }

  loginInsertLoadingSup(value) {
    const params = {
      userid: value.Supervisor_Id,
    };
    this.stageService.loginInsertLoadingSup(params).subscribe((res) => {
      if (res.success == true) {
      } else {
        this.utilService.showToastError('Something went wrong');
      }
    });
  }


  loginInsertSec(value) {
    const params = {
      userid: value.Supervisor_Id,
    };
    this.stageService.loginInsertSec(params).subscribe((res) => {
      if (res.success == true) {
      } else {
        this.utilService.showToastError('Something went wrong');
      }
    });
  }

  public storeAndProceed(data: any, noNeedDashView = false, path = '') {
    this.utilService.setStorageData('user', data).then(res => {
      if (noNeedDashView) {
        this.router.navigate([path], { replaceUrl: false });
      } else {
        this.gotoDashBoard(data);
      }
    });
    localStorage.setItem('podDriverId', data.DRIVERID_0);
  }

  public gotoDashBoard(data: any) {
    this.router.navigate(['/dashboard']);
    this.events.publish("user:login", true);
  }

  public async logout() {
    if (!localStorage.getItem('token')) return;
    this.translateService.get(['COMMON.LOGOUT', 'COMMON.LOGOUT_CONFIRMATION', 'COMMON.LOGOUT_DONE'])
      .subscribe(async languageRes => {
        this.utilService.showConfirmationPopup(languageRes['COMMON.LOGOUT'], languageRes['COMMON.LOGOUT_CONFIRMATION'], async cb => {
          if (cb == 1) {
            await this.utilService.showLoading();
            const userDetail = JSON.parse(localStorage.getItem('userDetail') as any);
            const params = {
              code: userDetail.Supervisor_Id
            }
            this.commonService.post('/logout', params).subscribe(async (res) => {
              if (res.success === true) {
                this.utilService.dismissLoading();
                const lang = localStorage.getItem('language');
                localStorage.clear();
                this.router.navigate(['/login']);
                this.utilService.showToastSucccess(languageRes['COMMON.LOGOUT_DONE']);
              } else {
                this.utilService.showToastError(res.message);
              }
            }, (err) => {
              this.utilService.dismissLoading();
              this.utilService.showErrorCall(err);
            });
          }
        });
      });
  }

}
