import { DataManager } from './data-manager.js';
import { UIController } from './ui-controller.js';
import { CategoryEditor } from './category-editor.js';
import { PromoEditor } from './promo-editor.js';
import { FooterEditor } from './footer-editor.js';

class AdminApp {
  constructor() {
    this.dataManager = new DataManager();
    this.uiController = new UIController();
    this.categoryEditor = null;
    this.promoEditor = null;
    this.footerEditor = null;

    this.init();
  }

  async init() {
    this.setupEventListeners();
    await this.loadInitialData();
  }

  setupEventListeners() {
    document.getElementById('saveBtn').addEventListener('click', () => this.save());

    const tabs = document.querySelectorAll('.sidebar-tab');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const tabName = tab.dataset.tab;
        this.switchTab(tabName);
      });
    });
  }

  async loadInitialData() {
    try {
      await this.dataManager.loadData();
      this.initializeEditors();
      this.uiController.showNotification('Данные загружены успешно', 'success');
    } catch (error) {
      console.error('Ошибка загрузки данных:', error);
      this.uiController.showNotification('Ошибка загрузки данных. Используйте пустую структуру.', 'error');
      this.initializeEditors();
    }
  }

  initializeEditors() {
    this.categoryEditor = new CategoryEditor(this.dataManager, this.uiController);
    this.promoEditor = new PromoEditor(this.dataManager, this.uiController);
    this.footerEditor = new FooterEditor(this.dataManager, this.uiController);

    window.categoryEditor = this.categoryEditor;

    this.categoryEditor.render();
    this.promoEditor.render();
    this.footerEditor.render();
  }

  switchTab(tabName) {
    const tabs = document.querySelectorAll('.sidebar-tab');
    const contents = document.querySelectorAll('.tab-content');

    tabs.forEach(tab => {
      tab.classList.toggle('active', tab.dataset.tab === tabName);
    });

    contents.forEach(content => {
      const contentId = {
        'categories': 'categoriesTab',
        'promo': 'promoTab',
        'footer': 'footerTab'
      }[tabName];

      content.classList.toggle('active', content.id === contentId);
    });
  }

  async save() {
    try {
      const validation = this.dataManager.validate();
      
      if (!validation.valid) {
        const errors = validation.errors.map(e => `${e.path}: ${e.message}`).join('\n');
        this.uiController.showNotification('Ошибки валидации:\n' + errors, 'error');
        return;
      }

      await this.dataManager.saveData();
      
      this.uiController.showNotification('Данные сохранены успешно', 'success');
    } catch (error) {
      this.uiController.showNotification('Ошибка сохранения: ' + error.message, 'error');
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new AdminApp();
});
