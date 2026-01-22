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

    document.addEventListener('click', (e) => {
      if (e.target.id === 'categoryModal') {
        this.closeModal();
      }
    });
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
        ${category.links.map(link => `<span class="category-link">${link.text}</span>`).join('')}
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

    const linksContainer = document.getElementById('categoryLinksList');
    linksContainer.innerHTML = '';
    category.links.forEach(link => {
      this.addLinkField(link.text, link.url);
    });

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
      titlePlain: formData.get('titlePlain').trim(),
      links: []
    };

    const url = formData.get('url')?.trim();
    if (url) {
      category.url = url;
    }

    const linkItems = document.querySelectorAll('#categoryLinksList .link-item');
    linkItems.forEach(item => {
      const text = item.querySelector('input[name="linkText"]').value.trim();
      const url = item.querySelector('input[name="linkUrl"]').value.trim();
      if (text && url) {
        category.links.push({ text, url });
      }
    });

    if (category.links.length === 0) {
      this.ui.showNotification('Добавьте хотя бы одну ссылку', 'error');
      return;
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

  addLinkField(text = '', url = '') {
    const container = document.getElementById('categoryLinksList');
    const linkItem = document.createElement('div');
    linkItem.className = 'link-item';
    linkItem.innerHTML = `
      <input type="text" name="linkText" class="form-input" placeholder="Текст ссылки" value="${text}" required>
      <input type="text" name="linkUrl" class="form-input" placeholder="/url" value="${url}" required>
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
}

window.categoryEditor = null;
