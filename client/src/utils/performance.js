// Performance optimization utilities

// Debounce function to limit how often a function can be called
export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

// Throttle function to limit how often a function can be called
export const throttle = (func, limit) => {
  let inThrottle;
  return function() {
    const args = arguments;
    const context = this;
    if (!inThrottle) {
      func.apply(context, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
};

// Memoize function to cache results of expensive function calls
export const memoize = (fn) => {
  const cache = {};
  return (...args) => {
    const key = JSON.stringify(args);
    if (cache[key] === undefined) {
      cache[key] = fn(...args);
    }
    return cache[key];
  };
};

// Lazy load images
export const lazyLoadImage = (imgSrc) => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.src = imgSrc;
    img.onload = () => resolve(img);
    img.onerror = reject;
  });
};

// Intersection Observer for lazy loading
export const createIntersectionObserver = (callback, options = {}) => {
  return new IntersectionObserver(callback, {
    root: null,
    rootMargin: '0px',
    threshold: 0.1,
    ...options,
  });
};

// Virtual scrolling for large lists
export const createVirtualScroll = (container, itemHeight, renderItem) => {
  const visibleItems = Math.ceil(container.clientHeight / itemHeight) + 1;
  let scrollTop = 0;
  let startIndex = 0;
  let endIndex = visibleItems;
  
  const updateVisibleItems = () => {
    startIndex = Math.floor(scrollTop / itemHeight);
    endIndex = Math.min(startIndex + visibleItems, renderItem.length);
    
    // Clear container
    container.innerHTML = '';
    
    // Create a spacer for items above the visible range
    const topSpacer = document.createElement('div');
    topSpacer.style.height = `${startIndex * itemHeight}px`;
    container.appendChild(topSpacer);
    
    // Render visible items
    for (let i = startIndex; i < endIndex; i++) {
      const itemElement = renderItem(i);
      itemElement.style.position = 'absolute';
      itemElement.style.top = `${i * itemHeight}px`;
      itemElement.style.width = '100%';
      itemElement.style.height = `${itemHeight}px`;
      container.appendChild(itemElement);
    }
    
    // Create a spacer for items below the visible range
    const bottomSpacer = document.createElement('div');
    bottomSpacer.style.height = `${(renderItem.length - endIndex) * itemHeight}px`;
    container.appendChild(bottomSpacer);
  };
  
  const handleScroll = throttle(() => {
    scrollTop = container.scrollTop;
    updateVisibleItems();
  }, 16); // ~60fps
  
  container.addEventListener('scroll', handleScroll);
  
  return {
    updateItems: (newRenderItem) => {
      renderItem = newRenderItem;
      updateVisibleItems();
    },
    destroy: () => {
      container.removeEventListener('scroll', handleScroll);
    },
  };
};

// Performance monitoring
export const measurePerformance = (name, fn) => {
  return (...args) => {
    const start = performance.now();
    const result = fn(...args);
    const end = performance.now();
    console.log(`${name} took ${end - start} milliseconds`);
    return result;
  };
};

// Request animation frame for smooth animations
export const requestAnimationFrame = (callback) => {
  return window.requestAnimationFrame(callback);
};

// Cancel animation frame
export const cancelAnimationFrame = (id) => {
  return window.cancelAnimationFrame(id);
};

// Web Workers for background processing
export const createWebWorker = (workerCode) => {
  const blob = new Blob([workerCode], { type: 'application/javascript' });
  const workerUrl = URL.createObjectURL(blob);
  return new Worker(workerUrl);
};

// Service Worker for caching
export const registerServiceWorker = async () => {
  if ('serviceWorker' in navigator) {
    try {
      const registration = await navigator.serviceWorker.register('/service-worker.js');
      console.log('Service Worker registered with scope:', registration.scope);
      return registration;
    } catch (error) {
      console.error('Service Worker registration failed:', error);
    }
  }
};

// Cache API for offline support
export const cacheData = async (cacheName, url, data) => {
  if ('caches' in window) {
    try {
      const cache = await caches.open(cacheName);
      const response = new Response(JSON.stringify(data));
      await cache.put(url, response);
      return true;
    } catch (error) {
      console.error('Cache error:', error);
      return false;
    }
  }
  return false;
};

// Retrieve cached data
export const getCachedData = async (cacheName, url) => {
  if ('caches' in window) {
    try {
      const cache = await caches.open(cacheName);
      const response = await cache.match(url);
      if (response) {
        return await response.json();
      }
    } catch (error) {
      console.error('Cache retrieval error:', error);
    }
  }
  return null;
};

// Optimized scroll handler
export const optimizedScrollHandler = (callback) => {
  let ticking = false;
  
  return () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        callback();
        ticking = false;
      });
      ticking = true;
    }
  };
};

// Preload critical resources
export const preloadResource = (url) => {
  const link = document.createElement('link');
  link.rel = 'preload';
  link.href = url;
  
  // Determine resource type based on URL extension
  const extension = url.split('.').pop().toLowerCase();
  if (extension === 'js') {
    link.as = 'script';
  } else if (extension === 'css') {
    link.as = 'style';
  } else if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(extension)) {
    link.as = 'image';
  } else if (['woff', 'woff2', 'ttf', 'eot'].includes(extension)) {
    link.as = 'font';
    link.crossOrigin = 'anonymous';
  }
  
  document.head.appendChild(link);
};

// Critical CSS inlining
export const inlineCriticalCSS = (css) => {
  const style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);
};

// Reduce JavaScript execution time
export const deferNonCriticalJS = (src) => {
  const script = document.createElement('script');
  script.src = src;
  script.defer = true;
  document.body.appendChild(script);
};

// Optimize images
export const optimizeImage = (imgElement, src, options = {}) => {
  const {
    width,
    height,
    quality = 80,
    format = 'auto',
  } = options;
  
  // Create a new Image object
  const img = new Image();
  
  // Set the src with optimization parameters
  let optimizedSrc = src;
  
  // Add width and height parameters if provided
  if (width) {
    optimizedSrc += `?width=${width}`;
  }
  
  if (height) {
    optimizedSrc += width ? `&height=${height}` : `?height=${height}`;
  }
  
  // Add quality parameter
  optimizedSrc += width || height ? `&quality=${quality}` : `?quality=${quality}`;
  
  // Add format parameter
  optimizedSrc += `&format=${format}`;
  
  // Set the optimized src
  img.src = optimizedSrc;
  
  // When the image loads, replace the original image
  img.onload = () => {
    imgElement.src = optimizedSrc;
  };
  
  // Handle errors
  img.onerror = () => {
    console.error('Failed to load optimized image:', optimizedSrc);
    imgElement.src = src; // Fallback to original
  };
};

// Performance budget monitoring
export const checkPerformanceBudget = () => {
  // Check if performance API is available
  if ('performance' in window) {
    // Get navigation timing
    const navigation = performance.getEntriesByType('navigation')[0];
    
    // Calculate metrics
    const loadTime = navigation.loadEventEnd - navigation.loadEventStart;
    const domContentLoaded = navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart;
    const firstPaint = performance.getEntriesByType('paint')[0]?.startTime || 0;
    const firstContentfulPaint = performance.getEntriesByType('paint')[1]?.startTime || 0;
    
    // Log metrics
    console.log('Performance Metrics:', {
      loadTime: `${loadTime}ms`,
      domContentLoaded: `${domContentLoaded}ms`,
      firstPaint: `${firstPaint}ms`,
      firstContentfulPaint: `${firstContentfulPaint}ms`,
    });
    
    // Check against budget
    const budget = {
      loadTime: 3000, // 3 seconds
      domContentLoaded: 1500, // 1.5 seconds
      firstPaint: 1000, // 1 second
      firstContentfulPaint: 1500, // 1.5 seconds
    };
    
    const warnings = [];
    
    if (loadTime > budget.loadTime) {
      warnings.push(`Load time exceeded budget: ${loadTime}ms > ${budget.loadTime}ms`);
    }
    
    if (domContentLoaded > budget.domContentLoaded) {
      warnings.push(`DOM Content Loaded exceeded budget: ${domContentLoaded}ms > ${budget.domContentLoaded}ms`);
    }
    
    if (firstPaint > budget.firstPaint) {
      warnings.push(`First Paint exceeded budget: ${firstPaint}ms > ${budget.firstPaint}ms`);
    }
    
    if (firstContentfulPaint > budget.firstContentfulPaint) {
      warnings.push(`First Contentful Paint exceeded budget: ${firstContentfulPaint}ms > ${budget.firstContentfulPaint}ms`);
    }
    
    // Log warnings
    if (warnings.length > 0) {
      console.warn('Performance Budget Warnings:', warnings);
    }
    
    return {
      loadTime,
      domContentLoaded,
      firstPaint,
      firstContentfulPaint,
      warnings,
    };
  }
  
  return null;
};