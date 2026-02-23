import { Component, OnInit } from '@angular/core';
// import { AuthService } from 'src/app/services/auth.service';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertController, LoadingController, ToastController } from '@ionic/angular';
import { BluetoothSerial } from '@awesome-cordova-plugins/bluetooth-serial/ngx';
import { UtilService } from 'src/app/services/util.service';
@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
})
export class LoginPage implements OnInit {
  // login = { username: '', password: '' };
  // submitted = false;

  // constructor(
  //   private router: Router,
  //   private authService: AuthService
  // ) {
  // }
   constructor(
       private bluetoothSerial: BluetoothSerial,
       private alertCtrl: AlertController,
       private loadingCtrl: LoadingController,
       private toastCtrl: ToastController,
       private router: Router,
       private route: ActivatedRoute,
       private utilService: UtilService
     ) {}

  ngOnInit() {
  }

  async onPrint() {
    this.bluetoothSerial.isEnabled().then(
      () => this.listDevices(),
      async () => {
         this.utilService.showToastError('Please turn on Bluetooth');
      }      
    );
  }

  async listDevices() {
    const devices = await this.bluetoothSerial.list();
    
    const alert = await this.alertCtrl.create({
      header: 'Select Printek Printer',
      inputs: devices.map(d => ({
        type: 'radio',
        label: d.name || d.address,
        value: d.address
      })),
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Connect',
          handler: (address) => this.processPrint(address)
        }
      ]
    });
    await alert.present();
  }

  async processPrint(address: string) {
    const loader = await this.loadingCtrl.create({ message: 'Printing Report...' });
    await loader.present();

    this.bluetoothSerial.connect(address).subscribe(async (status) => {
      
      // પ્રિન્ટર માટેનો ડેટા (ESC/POS format)
      let p = ""; 
      const line = "------------------------------------------\n";

      p += "           DELIVERY PREVIEW               \n";
      p += line;
      p += "Site: 1200 - Caribbean Bottlers T&T\n";
      p += "Status: Loads In Completed\n";
      p += "Route: VRS-0000838 | Vehicle: TAX967\n";
      p += "Driver: DS023 - SHAZAM HANIFF\n";
      p += "Date: 11/21/25\n";
      p += line;
      
      // Table Header
      p += "Product   Desc       Qty   Var   Unit\n";
      p += line;

      // Table Body (તમારા HTML મુજબના ડેટા)
      p += "410014    COKE 24PK   1     1     CS\n";
      p += "410032    CHIL 24PK   2     1     CS\n";
      
      p += line;
      p += "TOTAL:                3     2\n";
      p += line;
      p += "\n";
      p += "Checker: RSMUN - Supervisor\n";
      p += "Sig: __________________________\n\n";
      p += "Driver: SHAZAM HANIFF\n";
      p += "Sig: __________________________\n";
      p += "\n\n\n"; // કટ કરવા માટે એક્સ્ટ્રા સ્પેસ

      this.bluetoothSerial.write(p).then(async () => {
        const successToast = await this.toastCtrl.create({
          message: 'Print successful!',
          duration: 2000,
          color: 'success'
        });
        successToast.present();
        this.bluetoothSerial.disconnect();
        loader.dismiss();
      }).catch(err => {
        loader.dismiss();
        this.utilService.showToastError("Printing Error: " + err);
      });

    }, err => {
      loader.dismiss();
      this.utilService.showToastError("Connection Failed: " + err);
    });
  }

  // onLogin(form){
  //   this.submitted = true;
  //   if (form.valid) {
  //     this.authService.login(this.login);
  //   }
  // }

  // async configuration() {
  //   await this.router.navigate(['/dashboard']);
  // }
}
