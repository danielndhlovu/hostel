// HostelConnect Service Worker - Simple Implementation

const CACHE_NAME = 'hostelconnect-v1';
const OFFLINE_DATA_CACHE = 'hostelconnect-data-v1';

// Essential files to cache for offline functionality
const ESSENTIAL_FILES = [
  '/',
  '/index.html',
  '/styles.css',
  '/script.js',
  '/manifest.json',
  'https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;600;700&display=swap',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
];

// Simple hostel data for offline access
const OFFLINE_HOSTELS = [
  {
    id: 1,
    name: "Sunshine Student Residence",
    type: "Private Room",
    price: 750,
    location: "Near Campus",
    distance: "1.2km from campus",
    rating: "4.8",
    reviews: 125,
    verified: true,
    availability: 3,
    amenities: ["WiFi", "Security", "Kitchen", "Laundry"],
    description: "Modern student accommodation with excellent facilities.",
    images: ["https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=500"],
    owner: { name: "Mrs. Banda", verified: true },
    coordinates: { lat: -15.7975, lng: 35.0184 }
  },
  {
    id: 2,
    name: "Campus View Lodge",
    type: "Shared Room",
    price: 485,
    location: "City Center",
    distance: "2.5km from campus",
    rating: "4.3",
    reviews: 89,
    verified: true,
    availability: 6,
    amenities: ["WiFi", "Kitchen", "Study Room", "24/7 Water"],
    description: "Affordable shared accommodation with good facilities.",
    images: ["https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=500"],
    owner: { name: "Mr. Phiri", verified: true },
    coordinates: { lat: -15.8005, lng: 35.0194 }
  }
];

// Install event - cache essential files
self.addEventListener('install', (event) => {
  console.log('HostelConnect SW: Installing...');
  
  event.waitUntil(
    Promise.all([
      // Cache essential files
      caches.open(CACHE_NAME).then(cache => {
        console.log('SW: Caching essential files');
        return cache.addAll(ESSENTIAL_FILES);
      }),
      // Cache offline hostel data
      caches.open(OFFLINE_DATA_CACHE).then(cache => {
        console.log('SW: Caching offline hostel data');
        return cache.put(
          '/api/hostels/offline',
          new Response(JSON.stringify(OFFLINE_HOSTELS), {
            headers: { 'Content-Type': 'application/json' }
          })
        );
      })
    ])
  );
  
  self.skipWaiting();
});

// Activate event - clean old caches
self.addEventListener('activate', (event) => {
  console.log('HostelConnect SW: Activating...');
  
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME && cacheName !== OFFLINE_DATA_CACHE) {
            console.log('SW: Deleting old cache', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  
  self.clients.claim();
});

// Fetch event - handle network requests
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  
  // Handle API requests
  if (url.pathname.includes('/api/')) {
    event.respondWith(handleApiRequest(request));
    return;
  }
  
  // Handle static files
  event.respondWith(handleStaticRequest(request));
});

// Handle API requests with offline fallback
async function handleApiRequest(request) {
  try {
    // Try network first for fresh data
    const networkResponse = await fetch(request);
    
    if (networkResponse.ok) {
      // Cache successful API responses
      const cache = await caches.open(OFFLINE_DATA_CACHE);
      cache.put(request, networkResponse.clone());
      return networkResponse;
    }
    
    throw new Error('Network response not ok');
  } catch (error) {
    console.log('SW: Network failed, trying cache for', request.url);
    
    // Try cache
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    
    // Return offline hostel data for hostel requests
    if (request.url.includes('hostels')) {
      const offlineData = await caches.match('/api/hostels/offline');
      if (offlineData) {
        return offlineData;
      }
    }
    
    // Return offline response
    return new Response(
      JSON.stringify({
        error: 'Offline',
        message: 'You are currently offline. Limited data available.',
        data: OFFLINE_HOSTELS
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}

// Handle static file requests
async function handleStaticRequest(request) {
  try {
    // Try cache first for static files
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    
    // Try network
    const networkResponse = await fetch(request);
    
    if (networkResponse.ok) {
      // Cache successful responses
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
  } catch (error) {
    console.log('SW: Static file request failed', request.url);
    
    // For navigation requests, return cached app shell
    if (request.mode === 'navigate') {
      const appShell = await caches.match('/');
      if (appShell) {
        return appShell;
      }
    }
    
    // For images, return placeholder
    if (request.destination === 'image') {
      return new Response(
        `<svg width="300" height="200" xmlns="http://www.w3.org/2000/svg">
          <rect width="100%" height="100%" fill="#f5f5f5"/>
          <text x="50%" y="50%" text-anchor="middle" dy=".3em" fill="#757575">Image unavailable offline</text>
        </svg>`,
        { headers: { 'Content-Type': 'image/svg+xml' } }
      );
    }
    
    throw error;
  }
}

// Background sync for offline actions
self.addEventListener('sync', (event) => {
  console.log('SW: Background sync triggered', event.tag);
  
  if (event.tag === 'hostel-booking') {
    event.waitUntil(syncHostelBookings());
  }
  
  if (event.tag === 'student-verification') {
    event.waitUntil(syncStudentVerification());
  }
});

// Sync hostel bookings when back online
async function syncHostelBookings() {
  try {
    const pendingBookings = JSON.parse(localStorage.getItem('pendingBookings') || '[]');
    
    for (const booking of pendingBookings) {
      try {
        await fetch('/api/bookings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(booking)
        });
        
        console.log('SW: Synced booking', booking.id);
      } catch (error) {
        console.log('SW: Failed to sync booking', error);
      }
    }
    
    // Clear pending bookings after successful sync
    localStorage.setItem('pendingBookings', '[]');
  } catch (error) {
    console.log('SW: Booking sync failed', error);
  }
}

// Sync student verification when back online
async function syncStudentVerification() {
  try {
    const pendingVerifications = JSON.parse(localStorage.getItem('pendingVerifications') || '[]');
    
    for (const verification of pendingVerifications) {
      try {
        await fetch('/api/verify-student', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(verification)
        });
        
        console.log('SW: Synced verification', verification.id);
      } catch (error) {
        console.log('SW: Failed to sync verification', error);
      }
    }
    
    localStorage.setItem('pendingVerifications', '[]');
  } catch (error) {
    console.log('SW: Verification sync failed', error);
  }
}

// Push notification handler (ready for server implementation)
self.addEventListener('push', (event) => {
  console.log('SW: Push notification received');
  
  const options = {
    body: event.data ? event.data.text() : 'New hostel available near your campus!',
    icon: '/icons/icon-192x192.png',
    badge: '/icons/badge-72x72.png',
    vibrate: [100, 50, 100],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: 'hostel-notification'
    },
    actions: [
      {
        action: 'view',
        title: 'View Hostels',
        icon: '/icons/action-view.png'
      },
      {
        action: 'dismiss',
        title: 'Dismiss',
        icon: '/icons/action-dismiss.png'
      }
    ]
  };
  
  event.waitUntil(
    self.registration.showNotification('HostelConnect', options)
  );
});

// Notification click handler
self.addEventListener('notificationclick', (event) => {
  console.log('SW: Notification clicked', event.action);
  
  event.notification.close();
  
  if (event.action === 'view') {
    event.waitUntil(
      clients.openWindow('/')
    );
  }
});

// Message handler for communication with main thread
self.addEventListener('message', (event) => {
  console.log('SW: Message received', event.data);
  
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  
  if (event.data && event.data.type === 'STORE_BOOKING') {
    // Store booking for later sync
    const pendingBookings = JSON.parse(localStorage.getItem('pendingBookings') || '[]');
    pendingBookings.push(event.data.booking);
    localStorage.setItem('pendingBookings', JSON.stringify(pendingBookings));
    
    // Register for background sync
    self.registration.sync.register('hostel-booking');
  }
  
  if (event.data && event.data.type === 'GET_CACHE_SIZE') {
    getCacheSize().then(size => {
      event.ports[0].postMessage({ cacheSize: size });
    });
  }
});

// Helper function to get cache size
async function getCacheSize() {
  try {
    const cacheNames = await caches.keys();
    let totalSize = 0;
    
    for (const cacheName of cacheNames) {
      const cache = await caches.open(cacheName);
      const requests = await cache.keys();
      
      for (const request of requests) {
        const response = await cache.match(request);
        if (response) {
          const blob = await response.blob();
          totalSize += blob.size;
        }
      }
    }
    
    return Math.round(totalSize / 1024); // Return size in KB
  } catch (error) {
    console.log('SW: Failed to calculate cache size', error);
    return 0;
  }
}