export class FooterEditor {
  constructor(dataManager, uiController) {
    this.dataManager = dataManager;
    this.ui = uiController;
    this.setupEventListeners();
  }

  setupEventListeners() {
    document.getElementById('addFooterLeftBtn').addEventListener('click', () => {
      this.addFooterLink('left');
    });

    document.getElementById('addFooterRightBtn').addEventListener('click', () => {
      this.addFooterLink('right');
    });
  }

  render() {
    const footer = this.dataManager.getFooter();

    this.renderFooterLinks('left', footer.left || []);
    this.renderFooterLinks('right', footer.right || []);
  }

  renderFooterLinks(side, links) {
    const containerId = side === 'left' ? 'footerLeftList' : 'footerRightList';
    const container = document.getElementById(containerId);
    container.innerHTML = '';

    if (links.length === 0) {
      this.addFooterLink(side);
      return;
    }

    links.forEach((link, index) => {
      this.addFooterLink(side, link.text, link.url, index);
    });
  }

  addFooterLink(side, text = '', url = '', index = null) {
    const containerId = side === 'left' ? 'footerLeftList' : 'footerRightList';
    const container = document.getElementById(containerId);

    const linkItem = document.createElement('div');
    linkItem.className = 'footer-link-item';
    linkItem.dataset.side = side;
    linkItem.innerHTML = `
      <div class="footer-link-info">
        <input type="text" class="form-input footer-link-text" placeholder="Текст ссылки" value="${text}" style="margin-bottom: 8px;">
        <input type="text" class="form-input footer-link-url" placeholder="/url" value="${url}">
      </div>
      <button type="button" class="btn btn-danger btn-icon">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="18" y1="6" x2="6" y2="18"/>
          <line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
      </button>
    `;

    const inputs = linkItem.querySelectorAll('input');
    inputs.forEach(input => {
      input.addEventListener('input', () => {
        clearTimeout(this.saveTimeout);
        this.saveTimeout = setTimeout(() => {
          this.saveFooter();
        }, 500);
      });
    });

    linkItem.querySelector('.btn-danger').addEventListener('click', () => {
      linkItem.remove();
      this.saveFooter();
    });

    container.appendChild(linkItem);
  }

  saveFooter() {
    const footer = {
      left: [],
      right: []
    };

    document.querySelectorAll('#footerLeftList .footer-link-item').forEach(item => {
      const text = item.querySelector('.footer-link-text').value.trim();
      const url = item.querySelector('.footer-link-url').value.trim();
      if (text && url) {
        footer.left.push({ text, url });
      }
    });

    document.querySelectorAll('#footerRightList .footer-link-item').forEach(item => {
      const text = item.querySelector('.footer-link-text').value.trim();
      const url = item.querySelector('.footer-link-url').value.trim();
      if (text && url) {
        footer.right.push({ text, url });
      }
    });

    this.dataManager.setFooter(footer);
  }
}
