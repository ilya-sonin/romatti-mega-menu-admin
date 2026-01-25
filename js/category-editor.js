export class CategoryEditor {
  constructor(dataManager, uiController) {
    this.dataManager = dataManager;
    this.ui = uiController;
    this.currentEditIndex = -1;
    this.draggedIndex = null;

    this.setupEventListeners();
  }

  setupEventListeners() {
    document.getElementById('addCategoryBtn').addEventListener('click', () => this.openAddModal());
    document.getElementById('closeCategoryModal').addEventListener('click', () => this.closeModal());
    document.getElementById('cancelCategoryBtn').addEventListener('click', () => this.closeModal());
    document.getElementById('categoryForm').addEventListener('submit', (e) => this.handleSubmit(e));
    
    document.getElementById('addLinkBtn').addEventListener('click', () => this.addLinkField());
    document.getElementById('addContentBlockBtn').addEventListener('click', () => this.addContentBlock());
    document.getElementById('addRightPromoFeatureBtn').addEventListener('click', () => this.addRightPromoFeature());

    document.getElementById('contentFormat').addEventListener('change', (e) => {
      this.switchContentFormat(e.target.value);
    });

    document.getElementById('hasRightPromo').addEventListener('change', (e) => {
      document.getElementById('rightPromoFields').style.display = e.target.checked ? 'block' : 'none';
    });

    const modalTabs = document.querySelectorAll('.modal-tab');
    modalTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const tabName = tab.dataset.modalTab;
        this.switchModalTab(tabName);
      });
    });

    document.addEventListener('click', (e) => {
      if (e.target.id === 'categoryModal') {
        this.closeModal();
      }
    });
  }

  switchModalTab(tabName) {
    const tabs = document.querySelectorAll('.modal-tab');
    const contents = document.querySelectorAll('.modal-tab-content');

    tabs.forEach(tab => {
      tab.classList.toggle('active', tab.dataset.modalTab === tabName);
    });

    contents.forEach(content => {
      content.classList.toggle('active', content.dataset.tabContent === tabName);
    });
  }

  switchContentFormat(format) {
    const linksContent = document.getElementById('linksContent');
    const blocksContent = document.getElementById('contentBlocksContent');

    if (format === 'links') {
      linksContent.style.display = 'block';
      blocksContent.style.display = 'none';
    } else {
      linksContent.style.display = 'none';
      blocksContent.style.display = 'block';
    }
  }

  render() {
    const container = document.getElementById('categoriesList');
    container.innerHTML = '';

    const categories = this.dataManager.getCategories();

    if (categories.length === 0) {
      container.innerHTML = '<div style="padding: 40px; text-align: center; color: #999;">Нет категорий. Добавьте первую категорию.</div>';
      return;
    }

    categories.forEach((category, index) => {
      const card = this.createCategoryCard(category, index);
      container.appendChild(card);
    });
  }

  createCategoryCard(category, index) {
    const card = document.createElement('div');
    card.className = 'category-card';
    card.draggable = true;
    card.dataset.index = index;

    card.addEventListener('dragstart', (e) => this.handleDragStart(e, index));
    card.addEventListener('dragover', (e) => this.handleDragOver(e));
    card.addEventListener('drop', (e) => this.handleDrop(e, index));
    card.addEventListener('dragend', () => this.handleDragEnd());

    const titleHtml = category.title.replace(/<br>/g, ' ');
    const iconPath = `../romatti-mega-menu - v2/${category.icon}`;
    const fallbackIcon = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2224%22 height=%2224%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%23999%22 stroke-width=%222%22%3E%3Crect x=%223%22 y=%223%22 width=%2218%22 height=%2218%22/%3E%3C/svg%3E';

    let contentPreview = '';
    if (category.contentBlocks) {
      const totalItems = category.contentBlocks.reduce((sum, block) => sum + block.items.length, 0);
      contentPreview = `<span class="category-badge">Блоков: ${category.contentBlocks.length} (${totalItems} элементов)</span>`;
    } else if (category.links) {
      contentPreview = category.links.map(link => `<span class="category-link">${link.text}</span>`).join('');
    }

    const hasPromo = category.rightPromo ? '<span class="category-badge category-badge-promo">+ Промо-зона</span>' : '';

    card.innerHTML = `
      <div class="category-header">
        <div class="category-drag">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="3" y1="12" x2="21" y2="12"/>
            <line x1="3" y1="6" x2="21" y2="6"/>
            <line x1="3" y1="18" x2="21" y2="18"/>
          </svg>
        </div>
        <div class="category-icon">
          <img src="${iconPath}" alt="${category.titlePlain}" onerror="this.src='${fallbackIcon}'">
        </div>
        <div class="category-info">
          <div class="category-title">${titleHtml}</div>
          <div class="category-id">ID: ${category.id}</div>
          ${category.url ? `<div class="category-id">URL: ${category.url}</div>` : ''}
        </div>
        <div class="category-actions">
          <button class="btn btn-secondary btn-icon" onclick="window.categoryEditor.editCategory(${index})">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
            </svg>
          </button>
          <button class="btn btn-danger btn-icon" onclick="window.categoryEditor.deleteCategory(${index})">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="3 6 5 6 21 6"/>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
            </svg>
          </button>
        </div>
      </div>
      <div class="category-links">
        ${contentPreview}
        ${hasPromo}
      </div>
    `;

    return card;
  }

  handleDragStart(e, index) {
    this.draggedIndex = index;
    e.target.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
  }

  handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }

  handleDrop(e, targetIndex) {
    e.preventDefault();
    
    if (this.draggedIndex !== null && this.draggedIndex !== targetIndex) {
      this.dataManager.moveCategory(this.draggedIndex, targetIndex);
      this.render();
      this.ui.showNotification('Порядок категорий изменен', 'success');
    }
  }

  handleDragEnd() {
    document.querySelectorAll('.category-card').forEach(card => {
      card.classList.remove('dragging');
    });
    this.draggedIndex = null;
  }

  openAddModal() {
    this.currentEditIndex = -1;
    document.getElementById('categoryModalTitle').textContent = 'Добавить категорию';
    document.getElementById('categoryForm').reset();
    
    document.getElementById('categoryLinksList').innerHTML = '';
    document.getElementById('contentBlocksList').innerHTML = '';
    document.getElementById('rightPromoFeaturesList').innerHTML = '';
    
    document.getElementById('contentFormat').value = 'links';
    this.switchContentFormat('links');
    
    document.getElementById('hasRightPromo').checked = false;
    document.getElementById('rightPromoFields').style.display = 'none';
    
    this.switchModalTab('basic');
    
    this.addLinkField();
    
    this.ui.showModal('categoryModal');
  }

  editCategory(index) {
    this.currentEditIndex = index;
    const categories = this.dataManager.getCategories();
    const category = categories[index];

    document.getElementById('categoryModalTitle').textContent = 'Редактировать категорию';
    
    const form = document.getElementById('categoryForm');
    form.elements.id.value = category.id;
    form.elements.icon.value = category.icon;
    form.elements.title.value = category.title;
    form.elements.titlePlain.value = category.titlePlain;
    form.elements.url.value = category.url || '';

    const contentFormat = category.contentBlocks ? 'contentBlocks' : 'links';
    document.getElementById('contentFormat').value = contentFormat;
    this.switchContentFormat(contentFormat);

    if (category.links) {
      const linksContainer = document.getElementById('categoryLinksList');
      linksContainer.innerHTML = '';
      category.links.forEach(link => {
        this.addLinkField(link.text, link.url);
      });
    }

    if (category.contentBlocks) {
      const blocksContainer = document.getElementById('contentBlocksList');
      blocksContainer.innerHTML = '';
      category.contentBlocks.forEach(block => {
        this.addContentBlock(block);
      });
    }

    if (category.rightPromo) {
      document.getElementById('hasRightPromo').checked = true;
      document.getElementById('rightPromoFields').style.display = 'block';
      
      form.elements.rightPromoImage.value = category.rightPromo.image || '';
      form.elements.rightPromoBlobDecoration.value = category.rightPromo.blobDecoration || '';
      form.elements.rightPromoTitle.value = category.rightPromo.title || '';
      form.elements.rightPromoSubtitle.value = category.rightPromo.subtitle || '';
      form.elements.rightPromoButtonText.value = category.rightPromo.button?.text || '';
      form.elements.rightPromoButtonUrl.value = category.rightPromo.button?.url || '';
      form.elements.rightPromoMicrotext.value = category.rightPromo.microtext || '';
      
      const featuresContainer = document.getElementById('rightPromoFeaturesList');
      featuresContainer.innerHTML = '';
      if (category.rightPromo.features) {
        category.rightPromo.features.forEach(feature => {
          this.addRightPromoFeature(feature);
        });
      }
    } else {
      document.getElementById('hasRightPromo').checked = false;
      document.getElementById('rightPromoFields').style.display = 'none';
    }

    this.switchModalTab('basic');
    this.ui.showModal('categoryModal');
  }

  deleteCategory(index) {
    const categories = this.dataManager.getCategories();
    const category = categories[index];
    
    if (confirm(`Удалить категорию "${category.titlePlain}"?`)) {
      this.dataManager.deleteCategory(index);
      this.render();
      this.ui.showNotification('Категория удалена', 'success');
    }
  }

  closeModal() {
    this.ui.hideModal('categoryModal');
  }

  handleSubmit(e) {
    e.preventDefault();
    
    const form = e.target;
    const formData = new FormData(form);
    
    const category = {
      id: formData.get('id').trim(),
      icon: formData.get('icon').trim(),
      title: formData.get('title').trim(),
      titlePlain: formData.get('titlePlain').trim()
    };

    const url = formData.get('url')?.trim();
    if (url) {
      category.url = url;
    }

    const contentFormat = document.getElementById('contentFormat').value;

    if (contentFormat === 'links') {
      category.links = this.collectLinks();
      if (category.links.length === 0) {
        this.ui.showNotification('Добавьте хотя бы одну ссылку', 'error');
        return;
      }
    } else {
      category.contentBlocks = this.collectContentBlocks();
      if (category.contentBlocks.length === 0) {
        this.ui.showNotification('Добавьте хотя бы один блок контента', 'error');
        return;
      }
    }

    if (document.getElementById('hasRightPromo').checked) {
      category.rightPromo = this.collectRightPromo();
    }

    if (this.currentEditIndex === -1) {
      this.dataManager.addCategory(category);
      this.ui.showNotification('Категория добавлена', 'success');
    } else {
      this.dataManager.updateCategory(this.currentEditIndex, category);
      this.ui.showNotification('Категория обновлена', 'success');
    }

    this.render();
    this.closeModal();
  }

  collectLinks() {
    const links = [];
    const linkItems = document.querySelectorAll('#categoryLinksList .link-item');
    linkItems.forEach(item => {
      const text = item.querySelector('input[name="linkText"]').value.trim();
      const url = item.querySelector('input[name="linkUrl"]').value.trim();
      if (text && url) {
        links.push({ text, url });
      }
    });
    return links;
  }

  collectContentBlocks() {
    const blocks = [];
    const blockElements = document.querySelectorAll('.content-block');
    
    blockElements.forEach(blockEl => {
      const type = blockEl.querySelector('.block-type').value;
      const title = blockEl.querySelector('.block-title').value.trim();
      
      if (!title) return;
      
      const block = { type, title, items: [] };
      
      const itemElements = blockEl.querySelectorAll('.content-block-item');
      itemElements.forEach(itemEl => {
        const item = this.collectBlockItem(type, itemEl);
        if (item) {
          block.items.push(item);
        }
      });
      
      const allLinkText = blockEl.querySelector('.all-link-text')?.value.trim();
      const allLinkUrl = blockEl.querySelector('.all-link-url')?.value.trim();
      if (allLinkText && allLinkUrl) {
        block.allLink = { text: allLinkText, url: allLinkUrl };
      }
      
      if (block.items.length > 0) {
        blocks.push(block);
      }
    });
    
    return blocks;
  }

  collectBlockItem(type, itemEl) {
    if (type === 'collections') {
      const name = itemEl.querySelector('.item-name')?.value.trim();
      const style = itemEl.querySelector('.item-style')?.value.trim();
      const url = itemEl.querySelector('.item-url')?.value.trim();
      if (name && style && url) {
        return { name, style, url };
      }
    } else if (type === 'styles') {
      const text = itemEl.querySelector('.item-text')?.value.trim();
      const url = itemEl.querySelector('.item-url')?.value.trim();
      const separator = itemEl.querySelector('.item-separator')?.value.trim();
      if (text && url) {
        const item = { text, url };
        if (separator) item.separator = separator;
        return item;
      }
    } else {
      const text = itemEl.querySelector('.item-text')?.value.trim();
      const url = itemEl.querySelector('.item-url')?.value.trim();
      if (text && url) {
        return { text, url };
      }
    }
    return null;
  }

  collectRightPromo() {
    const form = document.getElementById('categoryForm');
    const features = [];
    
    document.querySelectorAll('#rightPromoFeaturesList .feature-item input').forEach(input => {
      const value = input.value.trim();
      if (value) features.push(value);
    });
    
    const promo = {
      title: form.elements.rightPromoTitle.value.trim(),
      subtitle: form.elements.rightPromoSubtitle.value.trim(),
      features: features,
      button: {
        text: form.elements.rightPromoButtonText.value.trim(),
        url: form.elements.rightPromoButtonUrl.value.trim()
      }
    };
    
    const image = form.elements.rightPromoImage.value.trim();
    if (image) {
      promo.image = image;
    }
    
    const blobDecoration = form.elements.rightPromoBlobDecoration.value.trim();
    if (blobDecoration) {
      promo.blobDecoration = blobDecoration;
    }
    
    const microtext = form.elements.rightPromoMicrotext.value.trim();
    if (microtext) {
      promo.microtext = microtext;
    }
    
    return promo;
  }

  addLinkField(text = '', url = '') {
    const container = document.getElementById('categoryLinksList');
    const linkItem = document.createElement('div');
    linkItem.className = 'link-item';
    linkItem.innerHTML = `
      <input type="text" name="linkText" class="form-input" placeholder="Текст ссылки" value="${text}">
      <input type="text" name="linkUrl" class="form-input" placeholder="/url" value="${url}">
      <button type="button" class="btn btn-danger btn-icon">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="18" y1="6" x2="6" y2="18"/>
          <line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
      </button>
    `;

    linkItem.querySelector('.btn-danger').addEventListener('click', () => {
      linkItem.remove();
    });

    container.appendChild(linkItem);
  }

  addContentBlock(blockData = null) {
    const container = document.getElementById('contentBlocksList');
    const blockEl = document.createElement('div');
    blockEl.className = 'content-block';
    
    const type = blockData?.type || 'main';
    const title = blockData?.title || '';
    
    blockEl.innerHTML = `
      <div class="content-block-header">
        <div>
          <select class="form-input block-type">
            <option value="main" ${type === 'main' ? 'selected' : ''}>Основные</option>
            <option value="special" ${type === 'special' ? 'selected' : ''}>Специальные</option>
            <option value="collections" ${type === 'collections' ? 'selected' : ''}>Коллекции</option>
            <option value="styles" ${type === 'styles' ? 'selected' : ''}>Стили</option>
          </select>
        </div>
        <button type="button" class="btn btn-danger btn-icon remove-block-btn">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="3 6 5 6 21 6"/>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
          </svg>
        </button>
      </div>
      <div class="form-group">
        <input type="text" class="form-input block-title" placeholder="Заголовок блока" value="${title}">
      </div>
      <div class="content-block-items"></div>
      <button type="button" class="btn btn-secondary btn-sm add-item-btn">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="12" y1="5" x2="12" y2="19"/>
          <line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
        Добавить элемент
      </button>
      <div class="form-group all-link-group" style="margin-top: 12px; display: none;">
        <label>Ссылка "Все..."</label>
        <div style="display: flex; gap: 8px;">
          <input type="text" class="form-input all-link-text" placeholder="Текст" value="${blockData?.allLink?.text || ''}">
          <input type="text" class="form-input all-link-url" placeholder="/url" value="${blockData?.allLink?.url || ''}">
        </div>
      </div>
    `;
    
    const typeSelect = blockEl.querySelector('.block-type');
    const allLinkGroup = blockEl.querySelector('.all-link-group');
    
    typeSelect.addEventListener('change', () => {
      const newType = typeSelect.value;
      allLinkGroup.style.display = (newType === 'collections' || newType === 'styles') ? 'block' : 'none';
      blockEl.querySelector('.content-block-items').innerHTML = '';
    });
    
    if (type === 'collections' || type === 'styles') {
      allLinkGroup.style.display = 'block';
    }
    
    blockEl.querySelector('.remove-block-btn').addEventListener('click', () => {
      blockEl.remove();
    });
    
    blockEl.querySelector('.add-item-btn').addEventListener('click', () => {
      this.addBlockItem(blockEl, typeSelect.value);
    });
    
    if (blockData?.items) {
      blockData.items.forEach(item => {
        this.addBlockItem(blockEl, type, item);
      });
    }
    
    container.appendChild(blockEl);
  }

  addBlockItem(blockEl, type, itemData = null) {
    const itemsContainer = blockEl.querySelector('.content-block-items');
    const itemEl = document.createElement('div');
    itemEl.className = 'content-block-item';
    
    if (type === 'collections') {
      itemEl.innerHTML = `
        <div style="display: flex; gap: 8px; margin-bottom: 8px;">
          <input type="text" class="form-input item-name" placeholder="Название (AURA)" value="${itemData?.name || ''}">
          <input type="text" class="form-input item-style" placeholder="Стиль (Modern)" value="${itemData?.style || ''}">
          <input type="text" class="form-input item-url" placeholder="/url" value="${itemData?.url || ''}">
          <button type="button" class="btn btn-danger btn-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
      `;
    } else if (type === 'styles') {
      itemEl.innerHTML = `
        <div style="display: flex; gap: 8px; margin-bottom: 8px;">
          <input type="text" class="form-input item-text" placeholder="Название стиля" value="${itemData?.text || ''}">
          <input type="text" class="form-input item-url" placeholder="/url" value="${itemData?.url || ''}">
          <input type="text" class="form-input item-separator" placeholder="·" style="max-width: 60px;" value="${itemData?.separator || ''}">
          <button type="button" class="btn btn-danger btn-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
      `;
    } else {
      itemEl.innerHTML = `
        <div style="display: flex; gap: 8px; margin-bottom: 8px;">
          <input type="text" class="form-input item-text" placeholder="Текст" value="${itemData?.text || ''}">
          <input type="text" class="form-input item-url" placeholder="/url" value="${itemData?.url || ''}">
          <button type="button" class="btn btn-danger btn-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
      `;
    }
    
    itemEl.querySelector('.btn-danger').addEventListener('click', () => {
      itemEl.remove();
    });
    
    itemsContainer.appendChild(itemEl);
  }

  addRightPromoFeature(value = '') {
    const container = document.getElementById('rightPromoFeaturesList');
    const featureItem = document.createElement('div');
    featureItem.className = 'feature-item';
    featureItem.innerHTML = `
      <input type="text" class="form-input" placeholder="Преимущество" value="${value}">
      <button type="button" class="btn btn-danger btn-icon">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="18" y1="6" x2="6" y2="18"/>
          <line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
      </button>
    `;

    featureItem.querySelector('.btn-danger').addEventListener('click', () => {
      featureItem.remove();
    });

    container.appendChild(featureItem);
  }
}

window.categoryEditor = null;
