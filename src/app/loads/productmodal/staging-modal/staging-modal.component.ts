import { Component, Input, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';

@Component({
  selector: 'app-staging-modal',
  templateUrl: './staging-modal.component.html',
  styleUrls: ['./staging-modal.component.scss'],
})
export class StagingModalComponent implements OnInit {
  @Input() options = [];
  constructor(private modalController: ModalController) {}

  ngOnInit() {
  }

  dismissModal() {
    this.modalController.dismiss();
  }

  selectOption(option: string) {
    this.modalController.dismiss(option); 
  }

}
