export class Validator {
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

        if (cat.contentBlocks) {
          if (!Array.isArray(cat.contentBlocks) || cat.contentBlocks.length === 0) {
            errors.push({ path: `categories[${index}].contentBlocks`, message: 'Должен быть хотя бы один блок' });
          } else {
            cat.contentBlocks.forEach((block, blockIndex) => {
              if (!block.type) {
                errors.push({ path: `categories[${index}].contentBlocks[${blockIndex}].type`, message: 'Обязательное поле' });
              } else if (!['main', 'special', 'collections', 'styles'].includes(block.type)) {
                errors.push({ path: `categories[${index}].contentBlocks[${blockIndex}].type`, message: 'Неверный тип блока' });
              }

              if (!block.title) {
                errors.push({ path: `categories[${index}].contentBlocks[${blockIndex}].title`, message: 'Обязательное поле' });
              }

              if (!Array.isArray(block.items) || block.items.length === 0) {
                errors.push({ path: `categories[${index}].contentBlocks[${blockIndex}].items`, message: 'Должен быть хотя бы один элемент' });
              } else {
                block.items.forEach((item, itemIndex) => {
                  if (block.type === 'collections') {
                    if (!item.name) {
                      errors.push({ path: `categories[${index}].contentBlocks[${blockIndex}].items[${itemIndex}].name`, message: 'Обязательное поле' });
                    }
                    if (!item.style) {
                      errors.push({ path: `categories[${index}].contentBlocks[${blockIndex}].items[${itemIndex}].style`, message: 'Обязательное поле' });
                    }
                  } else {
                    if (!item.text) {
                      errors.push({ path: `categories[${index}].contentBlocks[${blockIndex}].items[${itemIndex}].text`, message: 'Обязательное поле' });
                    }
                  }

                  if (!item.url) {
                    errors.push({ path: `categories[${index}].contentBlocks[${blockIndex}].items[${itemIndex}].url`, message: 'Обязательное поле' });
                  }
                });
              }

              if (block.allLink) {
                if (!block.allLink.text) {
                  errors.push({ path: `categories[${index}].contentBlocks[${blockIndex}].allLink.text`, message: 'Обязательное поле' });
                }
                if (!block.allLink.url) {
                  errors.push({ path: `categories[${index}].contentBlocks[${blockIndex}].allLink.url`, message: 'Обязательное поле' });
                }
              }
            });
          }
        } else if (cat.links) {
          if (!Array.isArray(cat.links) || cat.links.length === 0) {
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
        } else {
          errors.push({ path: `categories[${index}]`, message: 'Должно быть указано links или contentBlocks' });
        }

        if (cat.rightPromo) {
          if (!cat.rightPromo.title) {
            errors.push({ path: `categories[${index}].rightPromo.title`, message: 'Обязательное поле' });
          }
          
          if (!cat.rightPromo.button || !cat.rightPromo.button.text || !cat.rightPromo.button.url) {
            errors.push({ path: `categories[${index}].rightPromo.button`, message: 'Кнопка должна иметь текст и URL' });
          }
          
          if (!Array.isArray(cat.rightPromo.features) || cat.rightPromo.features.length === 0) {
            errors.push({ path: `categories[${index}].rightPromo.features`, message: 'Должно быть хотя бы одно преимущество' });
          }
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
