export const CONFIG = {
  dataSource: './menu-data.json',
  
  assetsPath: './',
  
  api: {
    endpoint: '/local/api/menu/index.php',
    enabled: false
  },
  
  autoSaveDelay: 500,
  
  validation: {
    maxCategories: 10,
    minCategories: 1,
    maxFeatures: 10,
    minFeatures: 1
  },
  
  notifications: {
    duration: 3000
  }
};
