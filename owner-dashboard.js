class OwnerDashboard {
    constructor() {
        this.currentSection = 'dashboard';
        this.charts = {};
        this.ownerData = this.generateOwnerData();
        
        this.init();
    }

    init() {
        this.setupNavigation();
        this.loadDashboard();
        this.setupActionItems();
        this.setupCharts();
    }

    setupNavigation() {
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const section = item.getAttribute('data-section');
                this.switchSection(section);
            });
        });
    }

    switchSection(section) {
        // Update active nav item
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        document.querySelector(`[data-section="${section}"]`).classList.add('active');

        // Show/hide sections
        document.querySelectorAll('.dashboard-section').forEach(sec => {
            sec.classList.remove('active');
        });
        document.getElementById(section).classList.add('active');

        this.currentSection = section;

        // Load section-specific content
        switch(section) {
            case 'dashboard':
                this.loadDashboard();
                break;
            case 'intelligence':
                this.loadIntelligenceCenter();
                break;
            case 'listings':
                this.loadListings();
                break;
            case 'bookings':
                this.loadBookings();
                break;
            case 'payouts':
                this.loadPayouts();
                break;
        }
    }

    generateOwnerData() {
        return {
            properties: [
                {
                    id: 1,
                    name: "Sunrise Student Residence",
                    address: "123 University Ave",
                    occupancyRate: 95,
                    monthlyRevenue: 12500,
                    rooms: 25,
                    availableRooms: 1,
                    avgRating: 4.8,
                    image: "https://images.unsplash.com/photo-1565182999561-18d7dc61c393?w=300&h=200&fit=crop"
                },
                {
                    id: 2,
                    name: "Campus View Apartments", 
                    address: "456 College St",
                    occupancyRate: 88,
                    monthlyRevenue: 18200,
                    rooms: 32,
                    availableRooms: 4,
                    avgRating: 4.6,
                    image: "https://images.unsplash.com/photo-1574362848149-11496d93a7c7?w=300&h=200&fit=crop"
                }
            ],
            actionItems: [
                { type: 'booking', message: 'New booking request from Sarah M.', priority: 'high', time: '2 hours ago' },
                { type: 'deposit', message: 'Deposit release requested - Room 201', priority: 'medium', time: '5 hours ago' },
                { type: 'maintenance', message: 'Maintenance request - Broken AC', priority: 'high', time: '1 day ago' },
                { type: 'review', message: 'New 5-star review received', priority: 'low', time: '2 days ago' }
            ],
            metrics: {
                totalEarnings: 30700,
                occupancyRate: 92,
                pendingPayouts: 5400,
                newInquiries: 8
            },
            intelligence: {
                demandTrends: [
                    { month: 'Jan', demand: 65, pricing: 850 },
                    { month: 'Feb', demand: 70, pricing: 875 },
                    { month: 'Mar', demand: 85, pricing: 925 },
                    { month: 'Apr', demand: 90, pricing: 950 },
                    { month: 'May', demand: 75, pricing: 900 },
                    { month: 'Jun', demand: 60, pricing: 825 }
                ],
                amenityRankings: [
                    { name: 'WiFi', importance: 95 },
                    { name: 'Laundry', importance: 88 },
                    { name: 'AC', importance: 85 },
                    { name: 'Study Room', importance: 82 },
                    { name: 'Gym', importance: 75 },
                    { name: 'Pool', importance: 65 }
                ],
                reviewSentiment: {
                    positive: 78,
                    neutral: 15,
                    negative: 7
                }
            }
        };
    }

    loadDashboard() {
        this.updateMetrics();
        this.updateActionItems();
        this.updateProperties();
        this.setupDashboardCharts();
    }

    updateMetrics() {
        const metrics = this.ownerData.metrics;
        
        document.querySelector('.metric-card:nth-child(1) .metric-value').textContent = `$${metrics.totalEarnings.toLocaleString()}`;
        document.querySelector('.metric-card:nth-child(2) .metric-value').textContent = `${metrics.occupancyRate}%`;
        document.querySelector('.metric-card:nth-child(3) .metric-value').textContent = `$${metrics.pendingPayouts.toLocaleString()}`;
        document.querySelector('.metric-card:nth-child(4) .metric-value').textContent = metrics.newInquiries;
    }

    updateActionItems() {
        const container = document.querySelector('.action-items');
        container.innerHTML = this.ownerData.actionItems.map(item => `
            <div class="action-item ${item.priority}">
                <div class="action-icon">
                    <i class="fas ${this.getActionIcon(item.type)}"></i>
                </div>
                <div class="action-content">
                    <div class="action-message">${item.message}</div>
                    <div class="action-time">${item.time}</div>
                </div>
                <button class="action-btn">
                    <i class="fas fa-chevron-right"></i>
                </button>
            </div>
        `).join('');
    }

    updateProperties() {
        const container = document.querySelector('.properties-grid');
        container.innerHTML = this.ownerData.properties.map(property => `
            <div class="property-card">
                <img src="${property.image}" alt="${property.name}" class="property-image">
                <div class="property-info">
                    <h3>${property.name}</h3>
                    <p class="property-address">${property.address}</p>
                    <div class="property-stats">
                        <div class="stat">
                            <span class="stat-value">${property.occupancyRate}%</span>
                            <span class="stat-label">Occupancy</span>
                        </div>
                        <div class="stat">
                            <span class="stat-value">$${property.monthlyRevenue.toLocaleString()}</span>
                            <span class="stat-label">Monthly Revenue</span>
                        </div>
                        <div class="stat">
                            <span class="stat-value">${property.avgRating}</span>
                            <span class="stat-label">Rating</span>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
    }

    setupDashboardCharts() {
        // Revenue Chart
        const revenueCtx = document.getElementById('revenueChart');
        if (revenueCtx && !this.charts.revenue) {
            this.charts.revenue = new Chart(revenueCtx, {
                type: 'line',
                data: {
                    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                    datasets: [{
                        label: 'Monthly Revenue',
                        data: [25000, 28000, 30000, 32000, 30700, 30700],
                        borderColor: '#FF5722',
                        backgroundColor: 'rgba(255, 87, 34, 0.1)',
                        tension: 0.4
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: {
                            display: false
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: {
                                callback: function(value) {
                                    return '$' + value.toLocaleString();
                                }
                            }
                        }
                    }
                }
            });
        }

        // Occupancy Chart
        const occupancyCtx = document.getElementById('occupancyChart');
        if (occupancyCtx && !this.charts.occupancy) {
            this.charts.occupancy = new Chart(occupancyCtx, {
                type: 'doughnut',
                data: {
                    labels: ['Occupied', 'Available'],
                    datasets: [{
                        data: [92, 8],
                        backgroundColor: ['#FF5722', '#f5f5f5'],
                        borderWidth: 0
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: {
                            position: 'bottom'
                        }
                    }
                }
            });
        }
    }

    loadIntelligenceCenter() {
        this.setupIntelligenceCharts();
    }

    setupIntelligenceCharts() {
        // Market Demand Chart
        const demandCtx = document.getElementById('demandChart');
        if (demandCtx && !this.charts.demand) {
            this.charts.demand = new Chart(demandCtx, {
                type: 'bar',
                data: {
                    labels: this.ownerData.intelligence.demandTrends.map(d => d.month),
                    datasets: [{
                        label: 'Market Demand %',
                        data: this.ownerData.intelligence.demandTrends.map(d => d.demand),
                        backgroundColor: 'rgba(255, 87, 34, 0.8)',
                        borderColor: '#FF5722',
                        borderWidth: 1
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: {
                            display: false
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            max: 100,
                            ticks: {
                                callback: function(value) {
                                    return value + '%';
                                }
                            }
                        }
                    }
                }
            });
        }

        // Pricing Trends Chart
        const pricingCtx = document.getElementById('pricingChart');
        if (pricingCtx && !this.charts.pricing) {
            this.charts.pricing = new Chart(pricingCtx, {
                type: 'line',
                data: {
                    labels: this.ownerData.intelligence.demandTrends.map(d => d.month),
                    datasets: [{
                        label: 'Average Pricing',
                        data: this.ownerData.intelligence.demandTrends.map(d => d.pricing),
                        borderColor: '#FF5722',
                        backgroundColor: 'rgba(255, 87, 34, 0.1)',
                        tension: 0.4
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: {
                            display: false
                        }
                    },
                    scales: {
                        y: {
                            ticks: {
                                callback: function(value) {
                                    return '$' + value;
                                }
                            }
                        }
                    }
                }
            });
        }

        // Amenity Rankings
        const amenityCtx = document.getElementById('amenityChart');
        if (amenityCtx && !this.charts.amenities) {
            this.charts.amenities = new Chart(amenityCtx, {
                type: 'horizontalBar',
                data: {
                    labels: this.ownerData.intelligence.amenityRankings.map(a => a.name),
                    datasets: [{
                        label: 'Importance Score',
                        data: this.ownerData.intelligence.amenityRankings.map(a => a.importance),
                        backgroundColor: 'rgba(255, 87, 34, 0.8)',
                        borderColor: '#FF5722',
                        borderWidth: 1
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: {
                            display: false
                        }
                    },
                    scales: {
                        x: {
                            beginAtZero: true,
                            max: 100
                        }
                    }
                }
            });
        }

        // Sentiment Analysis
        const sentimentCtx = document.getElementById('sentimentChart');
        if (sentimentCtx && !this.charts.sentiment) {
            this.charts.sentiment = new Chart(sentimentCtx, {
                type: 'pie',
                data: {
                    labels: ['Positive', 'Neutral', 'Negative'],
                    datasets: [{
                        data: [
                            this.ownerData.intelligence.reviewSentiment.positive,
                            this.ownerData.intelligence.reviewSentiment.neutral,
                            this.ownerData.intelligence.reviewSentiment.negative
                        ],
                        backgroundColor: ['#4CAF50', '#FFC107', '#F44336'],
                        borderWidth: 0
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: {
                            position: 'bottom'
                        }
                    }
                }
            });
        }
    }

    setupActionItems() {
        document.addEventListener('click', (e) => {
            if (e.target.closest('.action-btn')) {
                const actionItem = e.target.closest('.action-item');
                actionItem.style.opacity = '0.5';
                setTimeout(() => {
                    actionItem.remove();
                }, 300);
            }
        });
    }

    setupCharts() {
        // Initialize Chart.js defaults
        Chart.defaults.font.family = "'Inter', sans-serif";
        Chart.defaults.color = '#666';
    }

    loadListings() {
        // Placeholder for listings section
        console.log('Loading listings...');
    }

    loadBookings() {
        // Placeholder for bookings section
        console.log('Loading bookings...');
    }

    loadPayouts() {
        // Placeholder for payouts section
        console.log('Loading payouts...');
    }

    getActionIcon(type) {
        const icons = {
            booking: 'fa-calendar-check',
            deposit: 'fa-money-bill-wave',
            maintenance: 'fa-tools',
            review: 'fa-star'
        };
        return icons[type] || 'fa-bell';
    }
}

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new OwnerDashboard();
});

// PWA functionality
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then((registration) => {
                console.log('SW registered: ', registration);
            })
            .catch((registrationError) => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}