import { Validator } from './validator.js';
import { CONFIG } from './config.js';

export class DataManager {
  constructor() {
    this.data = {
      categories: [],
      promo: {
        image: '',
        blobDecoration: '',
        title: '',
        features: [],
        button: { text: '', url: '' }
      },
      footer: {
        left: [],
        right: []
      }
    };
    this.validator = new Validator();
  }

  async loadData() {
    try {
      const response = await fetch(CONFIG.dataSource);
      if (!response.ok) throw new Error('Не удалось загрузить данные');
      
      this.data = await response.json();
      return this.data;
    } catch (error) {
      console.warn('Используется пустая структура данных');
      throw error;
    }
  }

  getData() {
    return this.data;
  }

  setData(data) {
    this.data = data;
  }

  async saveData() {
    console.log('Сохранение данных:', this.data);
    console.log('TODO: Интегрировать с API Bitrix для сохранения в БД');
    
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ success: true });
      }, 300);
    });
  }

  getCategories() {
    return this.data.categories || [];
  }

  setCategories(categories) {
    this.data.categories = categories;
  }

  addCategory(category) {
    if (!this.data.categories) {
      this.data.categories = [];
    }
    this.data.categories.push(category);
  }

  updateCategory(index, category) {
    if (this.data.categories && this.data.categories[index]) {
      this.data.categories[index] = category;
    }
  }

  deleteCategory(index) {
    if (this.data.categories) {
      this.data.categories.splice(index, 1);
    }
  }

  moveCategory(fromIndex, toIndex) {
    if (!this.data.categories) return;
    
    const [movedItem] = this.data.categories.splice(fromIndex, 1);
    this.data.categories.splice(toIndex, 0, movedItem);
  }

  getPromo() {
    return this.data.promo || {
      image: '',
      blobDecoration: '',
      title: '',
      features: [],
      button: { text: '', url: '' }
    };
  }

  setPromo(promo) {
    this.data.promo = promo;
  }

  getFooter() {
    return this.data.footer || { left: [], right: [] };
  }

  setFooter(footer) {
    this.data.footer = footer;
  }

  validate() {
    return this.validator.validate(this.data);
  }
}
