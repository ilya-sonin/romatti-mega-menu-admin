export class Validator {
  constructor() {
    this.schema = {
      categories: {
        type: 'array',
        required: true,
        minItems: 1,
        maxItems: 10,
        item: {
          id: { type: 'string', required: true, pattern: /^[a-z_-]+$/ },
          icon: { type: 'string', required: true, pattern: /^assets\/.*\.(svg|png|jpg)$/ },
          title: { type: 'string', required: true },
          titlePlain: { type: 'string', required: true },
          url: { type: 'string', required: false },
          links: {
            type: 'array',
            required: true,
            minItems: 1,
            item: {
              text: { type: 'string', required: true },
              url: { type: 'string', required: true }
            }
          }
        }
      },
      promo: {
        type: 'object',
        required: true,
        fields: {
          image: { type: 'string', required: true },
          blobDecoration: { type: 'string', required: true },
          title: { type: 'string', required: true },
          features: { type: 'array', required: true, minItems: 1 },
          button: {
            type: 'object',
            required: true,
            fields: {
              text: { type: 'string', required: true },
              url: { type: 'string', required: true }
            }
          }
        }
      },
      footer: {
        type: 'object',
        required: true,
        fields: {
          left: { type: 'array', required: true },
          right: { type: 'array', required: true }
        }
      }
    };
  }

  validate(data) {
    const errors = [];

    if (!data.categories || !Array.isArray(data.categories)) {
      errors.push({ path: 'categories', message: 'Обязательное поле, должно быть массивом' });
    } else {
      if (data.categories.length === 0) {
        errors.push({ path: 'categories', message: 'Должна быть хотя бы одна категория' });
      }
      if (data.categories.length > 10) {
        errors.push({ path: 'categories', message: 'Максимум 10 категорий' });
      }

      data.categories.forEach((cat, index) => {
        if (!cat.id) {
          errors.push({ path: `categories[${index}].id`, message: 'Обязательное поле' });
        } else if (!/^[a-z_-]+$/.test(cat.id)) {
          errors.push({ path: `categories[${index}].id`, message: 'Только латиница, дефисы и подчеркивания' });
        }

        if (!cat.icon) {
          errors.push({ path: `categories[${index}].icon`, message: 'Обязательное поле' });
        } else if (!/^assets\/.*\.(svg|png|jpg)$/.test(cat.icon)) {
          errors.push({ path: `categories[${index}].icon`, message: 'Должен начинаться с assets/ и иметь расширение svg/png/jpg' });
        }

        if (!cat.title) {
          errors.push({ path: `categories[${index}].title`, message: 'Обязательное поле' });
        }

        if (!cat.titlePlain) {
          errors.push({ path: `categories[${index}].titlePlain`, message: 'Обязательное поле' });
        }

        if (!cat.links || !Array.isArray(cat.links) || cat.links.length === 0) {
          errors.push({ path: `categories[${index}].links`, message: 'Должна быть хотя бы одна ссылка' });
        } else {
          cat.links.forEach((link, linkIndex) => {
            if (!link.text) {
              errors.push({ path: `categories[${index}].links[${linkIndex}].text`, message: 'Обязательное поле' });
            }
            if (!link.url) {
              errors.push({ path: `categories[${index}].links[${linkIndex}].url`, message: 'Обязательное поле' });
            }
          });
        }
      });
    }

    if (!data.promo) {
      errors.push({ path: 'promo', message: 'Обязательное поле' });
    } else {
      if (!data.promo.image) errors.push({ path: 'promo.image', message: 'Обязательное поле' });
      if (!data.promo.blobDecoration) errors.push({ path: 'promo.blobDecoration', message: 'Обязательное поле' });
      if (!data.promo.title) errors.push({ path: 'promo.title', message: 'Обязательное поле' });
      if (!data.promo.features || data.promo.features.length === 0) {
        errors.push({ path: 'promo.features', message: 'Должно быть хотя бы одно преимущество' });
      }
      if (!data.promo.button || !data.promo.button.text || !data.promo.button.url) {
        errors.push({ path: 'promo.button', message: 'Кнопка должна иметь текст и URL' });
      }
    }

    if (!data.footer) {
      errors.push({ path: 'footer', message: 'Обязательное поле' });
    } else {
      if (!Array.isArray(data.footer.left)) {
        errors.push({ path: 'footer.left', message: 'Должно быть массивом' });
      }
      if (!Array.isArray(data.footer.right)) {
        errors.push({ path: 'footer.right', message: 'Должно быть массивом' });
      }
    }

    const categoryIds = data.categories?.map(c => c.id) || [];
    const uniqueIds = new Set(categoryIds);
    if (categoryIds.length !== uniqueIds.size) {
      errors.push({ path: 'categories', message: 'ID категорий должны быть уникальными' });
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }
}
