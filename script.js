// HostelConnect - Simple PWA Implementation
// Following the hostel and rental flow document

class HostelConnect {
  constructor() {
    this.hostels = [];
    this.filteredHostels = [];
    this.currentHostel = null;
    this.map = null;
    this.currentStep = 1;
    this.installPrompt = null;
    
    this.init();
  }
  
  async init() {
    this.setupEventListeners();
    this.loadHostels();
    this.initMap();
    this.setupForum(); // Add forum setup
    this.setupInstallPrompt();
    this.checkNetworkStatus();
  }
  
  setupEventListeners() {
    // Search functionality
    document.getElementById('searchBtn')?.addEventListener('click', () => this.performSearch());
    document.getElementById('searchInput')?.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') this.performSearch();
    });
    
    // Filters
    document.getElementById('locationFilter')?.addEventListener('change', () => this.applyFilters());
    document.getElementById('priceFilter')?.addEventListener('change', () => this.applyFilters());
    document.getElementById('roomTypeFilter')?.addEventListener('change', () => this.applyFilters());
    
    // Map toggle
    document.getElementById('mapToggle')?.addEventListener('click', () => this.toggleMap());
    document.getElementById('mapClose')?.addEventListener('click', () => this.closeMap());
    
    // Modals
    document.getElementById('becomeHostBtn')?.addEventListener('click', () => this.showToast('Host registration coming soon!'));
    
    // Modal close buttons
    document.querySelectorAll('.modal-close').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const modal = e.target.closest('.modal');
        if (modal) this.closeModal(modal.id);
      });
    });
    
    // Close modals on backdrop click
    document.querySelectorAll('.modal').forEach(modal => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) this.closeModal(modal.id);
      });
    });
    
    // Login form
    
    // Load more
    document.getElementById('loadMoreBtn')?.addEventListener('click', () => this.loadMoreHostels());
    
    // Install prompt
    document.getElementById('installBtn')?.addEventListener('click', () => this.installApp());
    document.getElementById('dismissInstall')?.addEventListener('click', () => this.dismissInstall());
    
    // Toast close
    document.getElementById('toastClose')?.addEventListener('click', () => this.hideToast());
    
    // Forum categories
    document.querySelectorAll('.category-btn').forEach(btn => {
      btn.addEventListener('click', (e) => this.switchForumCategory(e.target.dataset.category));
    });
  }
  
  // Data Loading and Management
  loadHostels() {
    // Generate simple mock data based on the document flow
    this.hostels = this.generateMockHostels();
    this.filteredHostels = [...this.hostels];
    this.renderHostels();
    this.updateResultsCount();
  }
  
  generateMockHostels() {
    const hostelNames = [
      'Sunshine Student Residence', 'Campus View Lodge', 'Green Valley Hostel',
      'University Heights', 'Scholar\'s Paradise', 'Academic Gardens',
      'Student Haven', 'College Heights', 'Learning Lodge', 'Education Villa',
      'Campus Corner', 'Study Central', 'Hillside Residence', 'City Campus Lodge',
      'Smart Student Housing', 'Future Leaders Hostel', 'Excellence Lodge',
      'Pioneer Student Center', 'Victory Residence', 'Success Lodge'
    ];
    
    const amenities = ['WiFi', 'Security', 'Kitchen', 'Laundry', 'Study Room', '24/7 Water', 'Parking'];
    const roomTypes = ['Private Room', 'Shared Room', 'Studio'];
    const locations = ['Near Campus', 'City Center', 'Suburbs'];
    
    return Array.from({ length: 20 }, (_, index) => ({
      id: index + 1,
      name: hostelNames[index],
      type: roomTypes[Math.floor(Math.random() * roomTypes.length)],
      price: Math.floor(Math.random() * 800) + 400,
      location: locations[Math.floor(Math.random() * locations.length)],
      distance: (Math.random() * 5 + 0.5).toFixed(1) + 'km from campus',
      rating: (Math.random() * 2 + 3).toFixed(1),
      reviews: Math.floor(Math.random() * 200) + 20,
      verified: Math.random() > 0.2,
      availability: Math.floor(Math.random() * 8) + 1,
      amenities: amenities.slice(0, Math.floor(Math.random() * 5) + 3),
      description: 'Comfortable student accommodation with excellent facilities and a safe environment.',
      images: [
        'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=500',
        'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=500',
        'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=500'
      ],
      owner: {
        name: 'Mrs. ' + ['Banda', 'Phiri', 'Mwale', 'Chirwa'][Math.floor(Math.random() * 4)],
        verified: Math.random() > 0.3,
        joinedDate: '2022',
        properties: Math.floor(Math.random() * 3) + 1
      },
      coordinates: {
        lat: -15.7975 + (Math.random() - 0.5) * 0.02,
        lng: 35.0184 + (Math.random() - 0.5) * 0.02
      }
    }));
  }
  
  // Search and Filtering
  performSearch() {
    const query = document.getElementById('searchInput').value.toLowerCase();
    if (!query) {
      this.filteredHostels = [...this.hostels];
    } else {
      this.filteredHostels = this.hostels.filter(hostel =>
        hostel.name.toLowerCase().includes(query) ||
        hostel.location.toLowerCase().includes(query) ||
        hostel.type.toLowerCase().includes(query)
      );
    }
    this.renderHostels();
    this.updateResultsCount();
  }
  
  applyFilters() {
    const location = document.getElementById('locationFilter').value;
    const price = document.getElementById('priceFilter').value;
    const roomType = document.getElementById('roomTypeFilter').value;
    
    this.filteredHostels = this.hostels.filter(hostel => {
      let match = true;
      
      if (location) {
        if (location === 'campus' && !hostel.distance.includes('< 2km')) match = false;
        else if (location !== 'campus' && !hostel.location.toLowerCase().includes(location)) match = false;
      }
      
      if (price) {
        const [min, max] = price.split('-').map(p => parseInt(p) || Infinity);
        if (hostel.price < min || hostel.price > max) match = false;
      }
      
      if (roomType && !hostel.type.toLowerCase().includes(roomType)) {
        match = false;
      }
      
      return match;
    });
    
    this.renderHostels();
    this.updateResultsCount();
  }
  
  // Rendering
  renderHostels() {
    const grid = document.getElementById('hostelsGrid');
    if (!grid) return;
    
    if (this.filteredHostels.length === 0) {
      grid.innerHTML = '<div class="no-results">No hostels found matching your criteria.</div>';
      return;
    }
    
    grid.innerHTML = this.filteredHostels.map(hostel => `
      <div class="hostel-card" onclick="hostelConnect.openHostelDetails(${hostel.id})">
        <div class="hostel-image">
          <img src="${hostel.images[0]}" alt="${hostel.name}" loading="lazy">
          ${hostel.verified ? '<div class="hostel-badge">Verified</div>' : ''}
        </div>
        <div class="hostel-content">
          <div class="hostel-header">
            <h3 class="hostel-title">${hostel.name}</h3>
            <div class="hostel-rating">
              <i class="fas fa-star"></i>
              <span>${hostel.rating}</span>
              <span>(${hostel.reviews})</span>
            </div>
          </div>
          
          <div class="hostel-details">
            <div class="hostel-detail">
              <i class="fas fa-bed"></i>
              <span>${hostel.type}</span>
            </div>
            <div class="hostel-detail">
              <i class="fas fa-map-marker-alt"></i>
              <span>${hostel.distance}</span>
            </div>
          </div>
          
          <div class="hostel-amenities">
            ${hostel.amenities.slice(0, 3).map(amenity => `<span class="amenity">${amenity}</span>`).join('')}
            ${hostel.amenities.length > 3 ? `<span class="amenity">+${hostel.amenities.length - 3} more</span>` : ''}
          </div>
          
          <div class="hostel-footer">
            <div class="hostel-price">$${hostel.price}/month</div>
            <div class="hostel-availability">${hostel.availability} spaces left</div>
          </div>
        </div>
      </div>
    `).join('');
    
    this.updateMapMarkers();
  }
  
  updateResultsCount() {
    const countEl = document.getElementById('resultsCount');
    if (countEl) {
      countEl.textContent = `${this.filteredHostels.length} hostels found`;
    }
  }
  
  loadMoreHostels() {
    // Simple implementation - just show a message
    this.showToast('All available hostels are shown');
  }
  
  // Hostel Details Modal (Following document flow)
  openHostelDetails(hostelId) {
    this.currentHostel = this.hostels.find(h => h.id === hostelId);
    if (!this.currentHostel) return;
    
    const modalBody = document.getElementById('modalBody');
    modalBody.innerHTML = this.createHostelDetailsContent();
    
    // Add event listeners for booking
    document.getElementById('bookHostelBtn')?.addEventListener('click', () => {
      this.closeModal('hostelModal');
      this.openBookingFlow();
    });
    
    // Gallery functionality
    document.querySelectorAll('.thumbnail').forEach((thumb, index) => {
      thumb.addEventListener('click', () => {
        document.querySelector('.main-image img').src = this.currentHostel.images[index];
      });
    });
    
    this.openModal('hostelModal');
  }
  
  createHostelDetailsContent() {
    const hostel = this.currentHostel;
    
    return `
      <div class="hostel-detail-content">
        <div class="detail-gallery">
          <div class="main-image">
            <img src="${hostel.images[0]}" alt="${hostel.name}">
          </div>
          <div class="thumbnail-images">
            ${hostel.images.slice(0, 3).map(img => `
              <div class="thumbnail">
                <img src="${img}" alt="Hostel image">
              </div>
            `).join('')}
          </div>
        </div>
        
        <div class="detail-info">
          <div class="detail-section">
            <h2>${hostel.name}</h2>
            <p>${hostel.type} • ${hostel.distance}</p>
            <div class="hostel-rating">
              <i class="fas fa-star"></i>
              <span>${hostel.rating} (${hostel.reviews} reviews)</span>
            </div>
          </div>
          
          <div class="detail-section">
            <h4>About this hostel</h4>
            <p>${hostel.description}</p>
          </div>
          
          <div class="detail-section">
            <h4>Amenities</h4>
            <div class="amenities-grid">
              ${hostel.amenities.map(amenity => `
                <div class="amenity-item">
                  <i class="fas fa-check"></i>
                  <span>${amenity}</span>
                </div>
              `).join('')}
            </div>
          </div>
          
          <div class="detail-section">
            <h4>Owner Information</h4>
            <div class="owner-info">
              <div class="owner-avatar">
                <i class="fas fa-user"></i>
              </div>
              <div>
                <h4>Hosted by ${hostel.owner.name}</h4>
                <p>${hostel.owner.verified ? 'Verified Owner' : 'Not verified'} • ${hostel.owner.properties} properties</p>
              </div>
            </div>
          </div>
          
          <div class="detail-section">
            <div class="hostel-footer">
              <div class="hostel-price">$${hostel.price}/month</div>
              <div class="hostel-availability">${hostel.availability} spaces available</div>
            </div>
            
            <div class="detail-actions">
              <button class="btn-primary" id="bookHostelBtn">Book Now</button>
              <button class="btn-secondary" onclick="hostelConnect.showToast('Contact feature coming soon!')">Contact Owner</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }
  
  // Booking Flow (Multi-step as per document)
  openBookingFlow() {
    this.currentStep = 1;
    this.renderBookingStep();
    this.openModal('bookingModal');
  }
  
  renderBookingStep() {
    const stepsContainer = document.getElementById('bookingSteps');
    const steps = [
      { title: 'Confirm Details', content: this.getConfirmDetailsStep() },
      { title: 'Student Verification', content: this.getVerificationStep() },
      { title: 'Payment', content: this.getPaymentStep() },
      { title: 'Confirmation', content: this.getConfirmationStep() }
    ];
    
    stepsContainer.innerHTML = `
      <div class="booking-step active">
        <div class="step-header">
          <div class="step-number">${this.currentStep}</div>
          <h3>${steps[this.currentStep - 1].title}</h3>
        </div>
        ${steps[this.currentStep - 1].content}
      </div>
    `;
    
    this.setupBookingStepListeners();
  }
  
  getConfirmDetailsStep() {
    return `
      <div class="booking-summary">
        <h4>Booking Summary</h4>
        <p><strong>Hostel:</strong> ${this.currentHostel.name}</p>
        <p><strong>Room Type:</strong> ${this.currentHostel.type}</p>
        <p><strong>Monthly Rate:</strong> $${this.currentHostel.price}</p>
        <p><strong>Booking Fee:</strong> $50 (non-refundable)</p>
        <p><strong>Security Deposit:</strong> $200 (refundable)</p>
        <hr>
        <p><strong>Total Due Today:</strong> $250</p>
      </div>
      <button class="btn-primary" onclick="hostelConnect.nextBookingStep()">Continue</button>
    `;
  }
  
  getVerificationStep() {
    return `
      <div class="verification-form">
        <div class="form-group">
          <label>Phone Number</label>
          <input type="tel" placeholder="Enter your phone number" required>
        </div>
        <div class="form-group">
          <label>Student ID Document</label>
          <input type="file" accept=".pdf,.jpg,.png" required>
          <small>Upload your student ID or university offer letter</small>
        </div>
        <div class="form-group">
          <label>University Email</label>
          <input type="email" placeholder="your.email@university.edu" required>
        </div>
      </div>
      <button class="btn-primary" onclick="hostelConnect.nextBookingStep()">Verify & Continue</button>
    `;
  }
  
  getPaymentStep() {
    return `
      <div class="payment-form">
        <h4>Payment Method</h4>
        <div class="form-group">
          <label>
            <input type="radio" name="payment" value="mobile" checked>
            Mobile Money (Airtel Money / TNM Mpamba)
          </label>
          <input type="tel" placeholder="Mobile money phone number">
        </div>
        <div class="form-group">
          <label>
            <input type="radio" name="payment" value="bank">
            Bank Transfer
          </label>
        </div>
        <div class="payment-summary">
          <p><strong>Amount to Pay:</strong> $250</p>
          <small>Payments are held securely until 24 hours after check-in</small>
        </div>
      </div>
      <button class="btn-primary" onclick="hostelConnect.nextBookingStep()">Pay Now</button>
    `;
  }
  
  getConfirmationStep() {
    return `
      <div class="booking-confirmation">
        <div style="text-align: center; margin-bottom: 2rem;">
          <i class="fas fa-check-circle" style="font-size: 3rem; color: var(--success);"></i>
          <h3>Booking Confirmed!</h3>
          <p>Your space at ${this.currentHostel.name} is secured.</p>
        </div>
        
        <div class="confirmation-details">
          <h4>Booking Details</h4>
          <p><strong>Confirmation Code:</strong> HC${Math.floor(Math.random() * 100000)}</p>
          <p><strong>Owner Contact:</strong> ${this.currentHostel.owner.name}</p>
          <p><strong>Next Steps:</strong> You will receive a confirmation email with check-in instructions.</p>
        </div>
        
        <div class="confirmation-actions">
          <button class="btn-primary" onclick="hostelConnect.closeModal('bookingModal')">Done</button>
          <button class="btn-secondary" onclick="hostelConnect.showToast('Calendar feature coming soon!')">Add to Calendar</button>
        </div>
      </div>
    `;
  }
  
  setupBookingStepListeners() {
    // Event listeners are set inline for simplicity
  }
  
  nextBookingStep() {
    if (this.currentStep < 4) {
      this.currentStep++;
      this.renderBookingStep();
    }
  }
  
  // Map Integration
  initMap() {
    if (typeof L === 'undefined') return;
    
    this.map = L.map('map').setView([-15.7975, 35.0184], 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(this.map);
  }
  
  toggleMap() {
    const mapContainer = document.getElementById('mapContainer');
    const resultsLayout = document.querySelector('.results-layout');
    const mapToggle = document.getElementById('mapToggle');
    
    if (mapContainer.classList.contains('active')) {
      mapContainer.classList.remove('active');
      resultsLayout.classList.remove('with-map');
      mapToggle.innerHTML = '<i class="fas fa-map"></i> Show Map';
    } else {
      mapContainer.classList.add('active');
      resultsLayout.classList.add('with-map');
      mapToggle.innerHTML = '<i class="fas fa-list"></i> Hide Map';
      setTimeout(() => this.map?.invalidateSize(), 300);
      this.updateMapMarkers();
    }
  }
  
  closeMap() {
    const mapContainer = document.getElementById('mapContainer');
    const resultsLayout = document.querySelector('.results-layout');
    const mapToggle = document.getElementById('mapToggle');
    
    mapContainer.classList.remove('active');
    resultsLayout.classList.remove('with-map');
    mapToggle.innerHTML = '<i class="fas fa-map"></i> Show Map';
  }
  
  updateMapMarkers() {
    if (!this.map) return;
    
    // Clear existing markers
    this.map.eachLayer(layer => {
      if (layer instanceof L.Marker) {
        this.map.removeLayer(layer);
      }
    });
    
    // Add markers for filtered hostels
    this.filteredHostels.forEach(hostel => {
      L.marker([hostel.coordinates.lat, hostel.coordinates.lng])
        .addTo(this.map)
        .bindPopup(`
          <div style="text-align: center;">
            <h4>${hostel.name}</h4>
            <p>${hostel.type}</p>
            <p><strong>$${hostel.price}/month</strong></p>
            <button onclick="hostelConnect.openHostelDetails(${hostel.id})" 
                    style="background: var(--primary); color: white; border: none; padding: 5px 10px; border-radius: 4px; cursor: pointer;">
              View Details
            </button>
          </div>
        `);
    });
  }
  
  
  // Community Forum (Enhanced Implementation)
  setupForum() {
    // Set up create post functionality
    document.getElementById('submitPost')?.addEventListener('click', () => this.createPost());
    
    // Set up tag selection
    document.querySelectorAll('.tag-option').forEach(tag => {
      tag.addEventListener('click', (e) => this.toggleTag(e.target));
    });
    
    // Initialize forum with default posts
    this.switchForumCategory('all');
  }
  
  toggleTag(tagElement) {
    tagElement.classList.toggle('selected');
  }
  
  createPost() {
    const input = document.getElementById('createPostInput');
    const content = input.value.trim();
    const isAnonymous = document.getElementById('postAnonymously').checked;
    const selectedTags = Array.from(document.querySelectorAll('.tag-option.selected')).map(tag => tag.dataset.tag);
    
    if (!content) {
      this.showToast('Please enter some content for your post.');
      return;
    }
    
    // Create new post (in a real app, this would be sent to server)
    const newPost = {
      title: content.substring(0, 80) + (content.length > 80 ? '...' : ''),
      content: content,
      author: isAnonymous ? 'Anonymous Student' : 'You',
      tags: selectedTags,
      replies: 0,
      upvotes: 0,
      time: 'Just now'
    };
    
    // Clear form
    input.value = '';
    document.getElementById('postAnonymously').checked = false;
    document.querySelectorAll('.tag-option.selected').forEach(tag => tag.classList.remove('selected'));
    
    // Add to current view (simplified)
    this.addPostToFeed(newPost);
    this.showToast('Post created successfully!');
  }
  
  addPostToFeed(post) {
    const forumPosts = document.getElementById('forumPosts');
    const postElement = this.createPostElement(post);
    forumPosts.insertAdjacentHTML('afterbegin', postElement);
  }
  
  createPostElement(post) {
    const tagsHtml = post.tags ? post.tags.map(tag => `<span class="post-tag">${tag}</span>`).join('') : '';
    
    return `
      <div class="forum-post">
        <div class="post-header">
          <div class="post-title">${post.title}</div>
          <div class="post-meta">${post.time}</div>
        </div>
        ${post.content && post.content !== post.title ? `<div class="post-content">${post.content}</div>` : ''}
        ${tagsHtml ? `<div class="post-tags">${tagsHtml}</div>` : ''}
        <div class="post-footer">
          <div class="post-author">By ${post.author}</div>
          <div class="post-actions">
            <button class="post-action upvote" data-count="${post.upvotes || 0}">
              <i class="fas fa-arrow-up"></i> <span>${post.upvotes || 0}</span>
            </button>
            <button class="post-action reply" data-count="${post.replies || 0}">
              <i class="fas fa-reply"></i> <span>${post.replies || 0} replies</span>
            </button>
            <button class="post-action report">
              <i class="fas fa-flag"></i> Report
            </button>
          </div>
        </div>
      </div>
    `;
  }
  
  switchForumCategory(category) {
    document.querySelectorAll('.category-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.category === category);
    });
    
    // Enhanced mock forum posts with tags and engagement
    const posts = {
      all: [
        { 
          title: 'Best hostels near main campus?', 
          author: 'Anonymous Student', 
          tags: ['#Security', '#BudgetTips'],
          replies: 12, 
          upvotes: 8,
          time: '2 hours ago' 
        },
        { 
          title: 'Looking for female roommate at Green Valley Hostel', 
          author: 'Sarah K.', 
          tags: ['#LookingForRoommate'],
          replies: 5, 
          upvotes: 3,
          time: '4 hours ago' 
        },
        { 
          title: 'Sunshine Residence - honest review after 6 months', 
          author: 'Anonymous Student', 
          tags: ['#LandlordReview'],
          replies: 23, 
          upvotes: 15,
          time: '1 day ago' 
        }
      ],
      housing: [
        { 
          title: 'What to look for when choosing a hostel?', 
          author: 'NewStudent2024', 
          tags: ['#BudgetTips', '#Security'],
          replies: 8, 
          upvotes: 12,
          time: '3 hours ago' 
        },
        { 
          title: 'Budget hostels vs premium - worth the difference?', 
          author: 'Anonymous Student', 
          tags: ['#BudgetTips'],
          replies: 15, 
          upvotes: 9,
          time: '6 hours ago' 
        }
      ],
      reviews: [
        { 
          title: 'Campus View Lodge - 5 months detailed review', 
          author: 'Student2023', 
          tags: ['#LandlordReview'],
          replies: 7, 
          upvotes: 6,
          time: '2 hours ago' 
        },
        { 
          title: 'Avoid University Heights - my bad experience', 
          author: 'Anonymous Student', 
          tags: ['#LandlordReview', '#Security'],
          replies: 19, 
          upvotes: 22,
          time: '1 day ago' 
        }
      ],
      roommates: [
        { 
          title: 'Female roommate wanted - shared room near library', 
          author: 'Sarah_K', 
          tags: ['#LookingForRoommate'],
          replies: 3, 
          upvotes: 1,
          time: '1 hour ago' 
        },
        { 
          title: 'Looking for study buddy + roommate combo', 
          author: 'Anonymous Student', 
          tags: ['#LookingForRoommate'],
          replies: 6, 
          upvotes: 4,
          time: '5 hours ago' 
        }
      ]
    };
    
    const forumPosts = document.getElementById('forumPosts');
    const categoryPosts = posts[category] || posts.all;
    
    forumPosts.innerHTML = categoryPosts.map(post => this.createPostElement(post)).join('');
    
    // Add event listeners for post actions
    this.setupPostActions();
  }
  
  setupPostActions() {
    // Upvote functionality
    document.querySelectorAll('.post-action.upvote').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const countSpan = e.currentTarget.querySelector('span');
        let count = parseInt(countSpan.textContent);
        if (e.currentTarget.classList.contains('voted')) {
          count--;
          e.currentTarget.classList.remove('voted');
        } else {
          count++;
          e.currentTarget.classList.add('voted');
        }
        countSpan.textContent = count;
      });
    });
    
    // Reply functionality (simplified)
    document.querySelectorAll('.post-action.reply').forEach(btn => {
      btn.addEventListener('click', () => {
        this.showToast('Reply feature coming soon!');
      });
    });
    
    // Report functionality
    document.querySelectorAll('.post-action.report').forEach(btn => {
      btn.addEventListener('click', () => {
        this.showToast('Post reported. Thank you for keeping our community safe.');
      });
    });
  }
  
  // Utility Functions
  openModal(modalId) {
    document.getElementById(modalId)?.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
  
  closeModal(modalId) {
    document.getElementById(modalId)?.classList.remove('active');
    document.body.style.overflow = '';
  }
  
  showToast(message) {
    const toast = document.getElementById('toast');
    const messageEl = document.getElementById('toastMessage');
    
    messageEl.textContent = message;
    toast.classList.add('active');
    
    setTimeout(() => this.hideToast(), 4000);
  }
  
  hideToast() {
    document.getElementById('toast')?.classList.remove('active');
  }
  
  // PWA Install
  setupInstallPrompt() {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.installPrompt = e;
      document.getElementById('installBanner')?.classList.add('active');
    });
    
    window.addEventListener('appinstalled', () => {
      document.getElementById('installBanner')?.classList.remove('active');
      this.showToast('HostelConnect installed successfully!');
    });
  }
  
  async installApp() {
    if (!this.installPrompt) return;
    
    this.installPrompt.prompt();
    const result = await this.installPrompt.userChoice;
    
    this.installPrompt = null;
    this.dismissInstall();
  }
  
  dismissInstall() {
    document.getElementById('installBanner')?.classList.remove('active');
  }
  
  // Network Status
  checkNetworkStatus() {
    const updateStatus = () => {
      if (!navigator.onLine) {
        this.showToast('You are offline. Using cached data.');
      }
    };
    
    window.addEventListener('offline', updateStatus);
    updateStatus();
  }
}

// Initialize the app
document.addEventListener('DOMContentLoaded', () => {
  window.hostelConnect = new HostelConnect();
});

// Service Worker Registration
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js')
    .then(registration => console.log('SW registered'))
    .catch(error => console.log('SW registration failed'));
}