import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { BrowserMultiFormatReader } from '@zxing/library';
import { Result } from '@zxing/library';
import { Router } from '@angular/router';
import { UtilService } from 'src/app/services/util.service';
import { TranslateService } from '@ngx-translate/core';
@Component({
  selector: 'app-product-scanner',
  templateUrl: './product-scanner.component.html',
  styleUrls: ['./product-scanner.component.scss'],
})
export class ProductScannerComponent implements OnInit {
  routeNumber;
  lvsNumber;
  scanner: BrowserMultiFormatReader;
  deliveryId;
  UPC;
  submitted = false;
  isScanning = false;
  isProcessing: boolean;
  showError: boolean = false;
  scanType: 'location' | 'product';
  supportedFormats = ['CODE_128', 'QR_CODE', 'CODE_39', 'EAN_13'];
  currentStream: MediaStream | null = null;
  type: any;
  userDetail: any;
  activeProduct: any;
  videoElement: HTMLVideoElement;
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private translateService: TranslateService,
    private utilService: UtilService
  ) {
    this.route.queryParams.subscribe((params) => {
      this.routeNumber = params.route_number;
      this.lvsNumber = params.lvs_number;
      this.scanType = params.scan_type;
      this.type = params.type;
    });
    this.scanner = new BrowserMultiFormatReader();
  }

  ngOnInit() {
    if (!this.scanner) {
      this.scanner = new BrowserMultiFormatReader();
    }
    this.startScan();
  }

  ionViewWillEnter() {
    this.userDetail = JSON.parse(localStorage.getItem('userDetail') as any);
    this.activeProduct = JSON.parse(
      localStorage.getItem('activeProduct') as any
    );
  }

  onBack() {
    setTimeout(() => {
      this.stopScan();
    }, 2000);
    if (this.type == 3) {
      this.router.navigate(['pickup/lvs-list'], {
        queryParams: {
          route_number: this.routeNumber,
          lvs_number: this.lvsNumber,
        },
      });
    } else {
      this.router.navigate(['pickup/location-confirmation'], {
        queryParams: {
          route_number: this.routeNumber,
          lvs_number: this.lvsNumber,
        },
      });
    }
  }

  async startScan() {
    this.isScanning = true;
    this.isProcessing = false;
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoDevices = devices.filter(
        (device) => device.kind === 'videoinput'
      );
      if (videoDevices.length > 0) {
        const backCamera = videoDevices.find(
          (device) =>
            device.label.toLowerCase().includes('back') ||
            device.label.toLowerCase().includes('environment')
        );
        const selectedDeviceId = backCamera
          ? backCamera.deviceId
          : videoDevices[0].deviceId;
        const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

        const constraints = {
          video: {
            deviceId: selectedDeviceId,
            facingMode: isMobile ? { exact: 'environment' } : 'user',
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
        };

        // const constraints = {
        //   video: {
        //     deviceId: selectedDeviceId,
        //     facingMode: { exact: 'environment' },
        //     width: { ideal: 1280 },
        //     height: { ideal: 1500 },
        //   },
        // };

        this.currentStream = await navigator.mediaDevices.getUserMedia(
          constraints
        );
        this.videoElement = document.querySelector('video') as HTMLVideoElement;
        this.videoElement.srcObject = this.currentStream;
        this.videoElement.play();

        this.adjustZoom(3.5);

        this.scanner.decodeFromVideoDevice(
          selectedDeviceId,
          'reader',
          (result: Result) => {
            if (this.isProcessing || !result) return;
            this.isProcessing = true;

            const decodedText = result.getText();
            if (
              decodedText &&
              decodedText.length >= 1 &&
              decodedText.length <= 15
            ) {
              if (this.userDetail.Picker === 2) {
                if (this.scanType === 'location') {
                  localStorage.setItem('scanned_location', decodedText);
                  this.router.navigate(['/pickup/location-confirmation'], {
                    queryParams: {
                      route_number: this.routeNumber,
                      lvs_number: this.lvsNumber,
                    },
                  });
                  setTimeout(() => {
                    this.stopScan();
                  }, 2000);
                } else if (this.scanType === 'product') {
                  localStorage.setItem('scanned_product', decodedText);
                  this.router.navigate(['/pickup/location-confirmation'], {
                    queryParams: {
                      route_number: this.routeNumber,
                      lvs_number: this.lvsNumber,
                    },
                  });
                  setTimeout(() => {
                    this.stopScan();
                  }, 2000);
                } else {
                  setTimeout(() => {
                    this.stopScan();
                  }, 2000);
                  this.utilService.showToastError('Invalid UPC Number');
                }
              } else {
                if (
                  this.activeProduct &&
                  (this.activeProduct.product || this.activeProduct.Product) ===
                    decodedText
                ) {
                  this.router.navigate(['pickup/lvs-list'], {
                    queryParams: {
                      route_number: this.routeNumber,
                      lvs_number: this.lvsNumber,
                    },
                  });
                  setTimeout(() => {
                    this.stopScan();
                  }, 2000);
                } else {
                  setTimeout(() => {
                    this.stopScan();
                  }, 2000);
                  this.router.navigate(['pickup/lvs-list'], {
                    queryParams: {
                      route_number: this.routeNumber,
                      lvs_number: this.lvsNumber,
                    },
                  });
                  this.utilService.showToastError(
                    'Scanned product does not match the active product'
                  );
                }
              }
            } else {
              setTimeout(() => {
                this.stopScan();
              }, 2000);
              this.utilService.showToastError('Invalid UPC Number');
            }
          }
        );
      } else {
        this.isScanning = false;
      }
    } catch (error) {
      this.isScanning = false;
    }
  }

  adjustZoom(event: number) {
    if (this.currentStream) {
      const videoTrack = this.currentStream.getVideoTracks()[0];
      const constraints: MediaTrackConstraints = {
        advanced: [{ zoom: event } as unknown as MediaTrackConstraintSet],
      };
      videoTrack
        .applyConstraints(constraints)
        .then(() => {
          console.log('Zoom applied successfully');
        })
        .catch((err) => {
          console.error('Error applying zoom constraints:', err);
        });
    } else {
      console.warn('No active video stream available to adjust zoom.');
    }
  }

  stopScan() {
    if (this.videoElement) {
      this.videoElement.pause();
      this.videoElement.srcObject = null;
    }
    if (this.currentStream) {
      this.currentStream.getTracks().forEach((track) => track.stop());
      this.currentStream = null;
    }
    this.scanner.reset();
    this.isScanning = false;
    this.isProcessing = false;
  }

  ngOnDestroy(): void {
    this.stopScan();
  }

  isValidUPC(value: string): boolean {
    return value?.length === 6 || value?.length === 12;
  }

  scanProduct() {
    this.showError = true;
    if (!this.isValidUPC(this.UPC)) {
      return;
    }
    const tripDetail = JSON.parse(localStorage.getItem('tripDetail'));
    if (tripDetail && tripDetail.UPC_Code === this.UPC) {
      this.router.navigate(['/pickup/pickup-confirmation'], {
        queryParams: {
          route_number: this.routeNumber,
          lvs_number: this.lvsNumber,
        },
      });
    } else {
      this.utilService.showToastError('Invalid UPC Number');
    }
  }
}
