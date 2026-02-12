import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export const PageTitleUpdater = () => {
  const location = useLocation();

  useEffect(() => {
    // 1. Update Document Title
    const titleMap = {
      '/': 'Login | GMS',
      '/dashboard': 'Dashboard | GMS',
      '/customers': 'Customers | GMS',
      '/vehicles': 'Vehicles | GMS',
      '/suppliers': 'Suppliers | GMS',
      '/purchases': 'Purchases | GMS',
    };
    document.title = titleMap[location.pathname] || 'GMS';

    // 2. Update Favicon
    const updateFavicon = () => {
      let link = document.querySelector("link[rel~='icon']");
      
      // If no link tag exists, create one
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
      }

      // VITE TIP: Paths starting with / look inside the 'public' folder.
      // If your SVGs are in public/icons/, you MUST include the /icons/ prefix.
      const iconPaths = {
        '/': '/icons/login.svg',
        '/dashboard': '/icons/dashboard.svg',
        '/customers': '/icons/customers.svg',
        '/vehicles': '/icons/vehicles.svg',
        '/suppliers': '/icons/suppliers.svg',
        '/purchases': '/icons/purchases.svg',
      };

      const newIconPath = iconPaths[location.pathname] || '/icons/favicon.svg';
      
      // Set type to image/svg+xml so the browser handles SVG correctly
      link.type = "image/svg+xml";
      link.href = newIconPath;
    };

    updateFavicon();
  }, [location]);

  return null; 
};