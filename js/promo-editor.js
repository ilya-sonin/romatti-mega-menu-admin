export class PromoEditor {
  constructor(dataManager, uiController) {
    this.dataManager = dataManager;
    this.ui = uiController;
    this.setupEventListeners();
  }

  setupEventListeners() {
    document.getElementById('addFeatureBtn').addEventListener('click', () => this.addFeatureField());
    
    document.getElementById('promoForm').addEventListener('change', () => {
      this.savePromo();
    });

    document.getElementById('promoForm').addEventListener('input', () => {
      clearTimeout(this.saveTimeout);
      this.saveTimeout = setTimeout(() => {
        this.savePromo();
      }, 500);
    });
  }

  render() {
    const promo = this.dataManager.getPromo();
    const form = document.getElementById('promoForm');

    form.elements.image.value = promo.image || '';
    form.elements.blobDecoration.value = promo.blobDecoration || '';
    form.elements.title.value = promo.title || '';
    form.elements.buttonText.value = promo.button?.text || '';
    form.elements.buttonUrl.value = promo.button?.url || '';

    const featuresContainer = document.getElementById('featuresList');
    featuresContainer.innerHTML = '';

    if (promo.features && promo.features.length > 0) {
      promo.features.forEach(feature => {
        this.addFeatureField(feature);
      });
    } else {
      this.addFeatureField();
    }
  }

  addFeatureField(value = '') {
    const container = document.getElementById('featuresList');
    const featureItem = document.createElement('div');
    featureItem.className = 'feature-item';
    featureItem.innerHTML = `
      <input type="text" name="feature" class="form-input" placeholder="Преимущество" value="${value}">
      <button type="button" class="btn btn-danger btn-icon">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="18" y1="6" x2="6" y2="18"/>
          <line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
      </button>
    `;

    const input = featureItem.querySelector('input');
    input.addEventListener('input', () => {
      clearTimeout(this.saveTimeout);
      this.saveTimeout = setTimeout(() => {
        this.savePromo();
      }, 500);
    });

    featureItem.querySelector('.btn-danger').addEventListener('click', () => {
      if (container.children.length > 1) {
        featureItem.remove();
        this.savePromo();
      } else {
        this.ui.showNotification('Должно быть хотя бы одно преимущество', 'warning');
      }
    });

    container.appendChild(featureItem);
  }

  savePromo() {
    const form = document.getElementById('promoForm');
    const formData = new FormData(form);

    const features = [];
    document.querySelectorAll('#featuresList input[name="feature"]').forEach(input => {
      const value = input.value.trim();
      if (value) {
        features.push(value);
      }
    });

    const promo = {
      image: formData.get('image').trim(),
      blobDecoration: formData.get('blobDecoration').trim(),
      title: formData.get('title').trim(),
      features: features,
      button: {
        text: formData.get('buttonText').trim(),
        url: formData.get('buttonUrl').trim()
      }
    };

    this.dataManager.setPromo(promo);
  }
}
