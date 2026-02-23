import { Injectable, NgZone } from '@angular/core';

import {
  AlertController,
  ActionSheetController,
  LoadingController,
  ToastController,
} from '@ionic/angular';

import { Storage } from '@ionic/storage';
import { Router } from '@angular/router';

import { environment } from '../../environments/environment';
import { TranslateService } from '@ngx-translate/core';
@Injectable({
  providedIn: 'root',
})
export class UtilService {
  public static isFilter: boolean = false;
  public static selectLocation;
  public static currentPos = {
    lat: 0,
    lng: 0,
  };

  public apiUrl: any = environment.host;
  public pictureUrl: any = '';
  // public fileTransfer: FileTransferObject;
  public loader: any = null;
  public isOnline = true;
  location: any;
  myImage = null;


  constructor(
    public router: Router,
    public alertCtrl: AlertController,
    public actionSheetCtrl: ActionSheetController,
    public loadingCtrl: LoadingController,
    public toastCtrl: ToastController,
    private storage: Storage,
    private ngZone: NgZone,
    private translateService: TranslateService
  ) // public transfer: FileTransfer
  {
    this.pictureUrl = environment.host + 'uploads/';
    // this.fileTransfer = this.transfer.create();
  }

  setOnline(flag: boolean) {
    this.isOnline = flag;
  }

  async showToast(message: string = 'COMMON.WENT_WRONG') {
    this.translateService.get(message).subscribe(async (res) => {
      const toast = await this.toastCtrl.create({
        message: res,
        duration: 3000,
      });
      toast.present();
    });
  }

  async showAlert(
    title: string,
    subTitle: string,
    message: string,
    callback?: any,
    buttonText = 'COMMON.OK'
  ) {
    this.translateService.get(buttonText).subscribe(async (res) => {
      const alert = await this.alertCtrl.create({
        header: title,
        subHeader: subTitle,
        message,
        backdropDismiss: false,
        buttons: [
          {
            text: res,
            role: 'cancel',
            handler: (blah) => {
              if (callback) {
                callback();
              }
            },
          },
        ],
      });

      await alert.present();
    });
  }

  async showConfirmationPopup(
    title: string,
    msg: string,
    callback: any,
    buttonText: any = ''
  ) {
    this.translateService
      .get(['COMMON.YES', 'COMMON.NO'])
      .subscribe(async (languageRes) => {
        buttonText = buttonText
          ? buttonText
          : [languageRes['COMMON.YES'], languageRes['COMMON.NO']];
      });
    const alert = await this.alertCtrl.create({
      header: title,
      message: msg,
      buttons: [
        {
          text: buttonText[1],
          role: 'cancel',
          handler: (blah) => {
            callback(0);
          },
        },
        {
          text: buttonText[0],
          handler: () => {
            callback(1);
          },
        },
      ],
    });

    await alert.present();
  }

  async showLoading(message: string = 'Please wait') {
    await this.loadingCtrl
      .create({
        message,
        animated: true,
      })
      .then((loader) => {
        this.loader = loader;
        this.loader.present();
      });
  }
  async showToastSucccess(message: string = '') {
    const toast = await this.toastCtrl.create({
      message,
      duration: 3000,
      color: 'success',
    });
    toast.present();
  }
  async showToastError(message: string = '') {
    const toast = await this.toastCtrl.create({
      message,
      duration: 3000,
      color: 'danger',
    });
    toast.present();
  }
  async dismissLoading() {
    if (this.loader) {
      this.loader.dismiss();
    }
  }


  public showErrorCall(err: any, showErrToast: boolean = false, errMsg?: any) {
    if (err.status === 401) {
      // this.logout();
      localStorage.clear();
      this.storage.clear();
      this.router.navigate(['/login']);
    }
    if (err.error) {
      try {
        const errBody = err.error;
        errMsg = errBody.message;
        if (typeof errMsg === 'object') {
          let errTypes: any = [];
          Object.keys(errMsg).forEach((key) => {
            errTypes = errTypes.concat(errMsg[key]);
          });
          errMsg = errTypes.join(',');
        }
      } catch (error) {
        this.showToast();
      }
    } else {
      this.showToast();
    }

    if (errMsg) {
      this.showToast(errMsg);
    } else {
      this.showToast(errMsg);
    }
  }

  logout() {
    if (!localStorage.getItem('token')) return;
    localStorage.setItem('forceLogin', 'true');
    this.translateService
      .get(['COMMON.LOGOUT_MESSAGE', 'COMMON.LOGIN_AGAIN'])
      .subscribe(async (languageRes) => {
        this.showAlert(
          languageRes['COMMON.LOGOUT_MESSAGE'],
          languageRes['COMMON.LOGIN_AGAIN'],
          '',
          () => {
            localStorage.clear();
            this.storage.clear();
            this.router.navigate(['/login'], { replaceUrl: true });
            window.dispatchEvent(new CustomEvent('user:logout'));
          },
          'Login'
        );
      });
  }

  dataURItoBlob(dataURI: string) {
    // convert base64/URLEncoded data component to raw binary data held in a string
    let byteString;
    if (dataURI.split(',')[0].indexOf('base64') >= 0) {
      byteString = atob(dataURI.split(',')[1]);
    } else {
      byteString = unescape(dataURI.split(',')[1]);
    }

    // separate out the mime component
    const mimeString = dataURI.split(',')[0].split(':')[1].split(';')[0];

    // write the bytes of the string to a typed array
    const ia = new Uint8Array(byteString.length);
    for (let i = 0; i < byteString.length; i++) {
      ia[i] = byteString.charCodeAt(i);
    }

    return new Blob([ia], { type: mimeString });
  }

  async setStorageData(key: string, value: any) {
    return await this.storage.set(key, JSON.stringify(value));
  }

  async getStorageData(key: string) {
    const value: any = await this.storage.get(key);
    return JSON.parse(value);
  }

  async removeStorageData(key: string) {
    return await this.storage.remove(key);
  }

  public formatNumber(value: string): string {
    if (!value) {
      return '';
    }
    const regex = /[-+*/()=,\s]/g;
    value = value.replace(regex, '');
    const parts = value.toString().split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return parts.join('.');
  }

  redirectToBrowser(link: string) {
    window.open(link, '_system');
  }

  getStopPermission() {
    return localStorage.getItem('permissions')
      ? JSON.parse(localStorage.getItem('permissions') as string)[0]
      : null;
  }

  formatDate(dateString) {
    const date = new Date(dateString);
    const day = String(date.getUTCDate()).padStart(2, '0');
    const month = String(date.getUTCMonth() + 1).padStart(2, '0');
    const year = date.getUTCFullYear();
    return `${month}/${day}/${year}`;
  }
}
