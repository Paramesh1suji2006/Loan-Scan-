// Admin Dashboard JavaScript
class AdminDashboard {
    constructor() {
        this.backend = new LoanScamBackend();
        this.refreshInterval = 30000; // 30 seconds
        this.init();
    }

    async init() {
        await this.loadDashboardData();
        this.startAutoRefresh();
        this.setupEventListeners();
    }

    async loadDashboardData() {
        try {
            // Load real user data only
            const realApplications = this.getRealApplications();
            console.log('Dashboard Debug - Found applications:', realApplications.length);
            console.log('Dashboard Debug - Applications data:', realApplications);
            
            const analytics = this.calculateRealAnalytics(realApplications);
            console.log('Dashboard Debug - Analytics:', analytics);
            
            this.updateStatistics(analytics);
            this.updateCharts(analytics);
            this.updateApplicationsTable();
            this.updateFraudTrends(analytics.fraudTrends);
        } catch (error) {
            console.error('Error loading dashboard data:', error);
            this.showNoDataMessage();
        }
    }

    calculateRealAnalytics(applications) {
        const aiEngine = new LoanScamAI();
        let eligibleCount = 0;
        let fraudCount = 0;
        let highRiskCount = 0;
        const schemeStats = {};
        const districtStats = {};
        const riskDistribution = { low: 0, medium: 0, high: 0 };

        applications.forEach(app => {
            const aiReport = aiEngine.generateAIReport(app);
            
            // Count eligible applications
            if (aiReport.eligibility.eligible) eligibleCount++;
            
            // Count fraud attempts and high risk
            if (aiReport.fraud.level === 'medium' || aiReport.fraud.level === 'high') {
                fraudCount++;
            }
            if (aiReport.fraud.level === 'high') {
                highRiskCount++;
            }
            
            // Risk distribution
            riskDistribution[aiReport.fraud.level]++;
            
            // Scheme-wise stats
            const scheme = app['scheme-type'] || 'unknown';
            if (!schemeStats[scheme]) {
                schemeStats[scheme] = { total: 0, eligible: 0, fraudulent: 0 };
            }
            schemeStats[scheme].total++;
            if (aiReport.eligibility.eligible) schemeStats[scheme].eligible++;
            if (aiReport.fraud.level === 'high') schemeStats[scheme].fraudulent++;
            
            // District-wise stats
            const district = app.district || 'unknown';
            if (!districtStats[district]) {
                districtStats[district] = { total: 0, eligible: 0, avgScore: 0 };
            }
            districtStats[district].total++;
            if (aiReport.eligibility.eligible) districtStats[district].eligible++;
            districtStats[district].avgScore += aiReport.eligibility.score;
        });
        
        // Calculate average scores
        Object.keys(districtStats).forEach(district => {
            districtStats[district].avgScore = Math.round(districtStats[district].avgScore / districtStats[district].total);
        });

        return {
            totalApplications: applications.length,
            eligibleApplications: eligibleCount,
            fraudAttempts: fraudCount,
            highRiskFraud: highRiskCount,
            schemeWiseStats: schemeStats,
            districtWiseStats: districtStats,
            fraudTrends: { riskDistribution }
        };
    }

    async generateSampleData() {
        // No sample data - only show real user submissions
        return;
    }

    updateStatistics(analytics) {
        document.getElementById('total-applications').textContent = analytics.totalApplications || 0;
        document.getElementById('eligible-applications').textContent = analytics.eligibleApplications || 0;
        document.getElementById('fraud-attempts').textContent = analytics.fraudAttempts || 0;
        document.getElementById('high-risk-fraud').textContent = analytics.highRiskFraud || 0;
    }

    updateCharts(analytics) {
        // Update scheme-wise chart
        const schemeChart = document.getElementById('scheme-chart');
        const schemeStats = analytics.schemeWiseStats;
        
        let schemeHtml = '<div style="text-align: left;">';
        Object.keys(schemeStats).forEach(scheme => {
            const stats = schemeStats[scheme];
            const eligibilityRate = Math.round((stats.eligible / stats.total) * 100);
            
            schemeHtml += `
                <div style="margin-bottom: 1rem;">
                    <strong style="color: #1a1a1a !important; font-size: 14px;">${scheme.replace('-', ' ').toUpperCase()}</strong><br>
                    <small style="color: #1a1a1a !important; font-size: 12px; font-weight: 600;">Total: ${stats.total} | Eligible: ${stats.eligible} (${eligibilityRate}%) | Fraud: ${stats.fraudulent}</small>
                    <div style="background: #e9ecef; height: 8px; border-radius: 4px; margin-top: 4px;">
                        <div style="background: #28a745; height: 100%; width: ${eligibilityRate}%; border-radius: 4px;"></div>
                    </div>
                </div>
            `;
        });
        schemeHtml += '</div>';
        schemeChart.innerHTML = schemeHtml;

        // Update district-wise chart
        const districtChart = document.getElementById('district-chart');
        const districtStats = analytics.districtWiseStats;
        
        let districtHtml = '<div style="text-align: left;">';
        Object.keys(districtStats).forEach(district => {
            const stats = districtStats[district];
            const eligibilityRate = Math.round((stats.eligible / stats.total) * 100);
            
            districtHtml += `
                <div style="margin-bottom: 1rem;">
                    <strong style="color: #1a1a1a !important; font-size: 14px;">${district.toUpperCase()}</strong><br>
                    <small style="color: #1a1a1a !important; font-size: 12px; font-weight: 600;">Applications: ${stats.total} | Avg Score: ${stats.avgScore}/100</small>
                    <div style="background: #e9ecef; height: 8px; border-radius: 4px; margin-top: 4px;">
                        <div style="background: #007bff; height: 100%; width: ${stats.avgScore}%; border-radius: 4px;"></div>
                    </div>
                </div>
            `;
        });
        districtHtml += '</div>';
        districtChart.innerHTML = districtHtml;
    }

    getRealApplications() {
        const allApplications = [];
        
        // Get from eligibilityData (current session)
        const eligibilityData = JSON.parse(localStorage.getItem('eligibilityData') || '{}');
        if (eligibilityData && Object.keys(eligibilityData).length > 0) {
            allApplications.push(eligibilityData);
        }
        
        // Get from applications array (stored submissions)
        const applications = JSON.parse(localStorage.getItem('applications') || '[]');
        allApplications.push(...applications);
        
        // Get from eligibilityResults (processed results)
        const results = JSON.parse(localStorage.getItem('eligibilityResults') || '[]');
        allApplications.push(...results);
        
        // Get from userApplications (user-specific)
        const userApps = JSON.parse(localStorage.getItem('userApplications') || '[]');
        allApplications.push(...userApps);
        
        // Remove duplicates and invalid entries
        const uniqueApps = allApplications.filter((app, index, self) => 
            app && app.age && app.income && app['scheme-type'] &&
            index === self.findIndex(a => 
                a.age === app.age && 
                a.income === app.income && 
                a['scheme-type'] === app['scheme-type'] &&
                a.district === app.district
            )
        );
        
        return uniqueApps;
    }
    
    updateApplicationsTable() {
        const tbody = document.getElementById('applications-tbody');
        const realApplications = this.getRealApplications();

        if (realApplications.length === 0) {
            tbody.innerHTML = '<tr><td colspan="8" style="text-align: center; color: #1a1a1a !important; font-weight: 600;">No applications submitted yet</td></tr>';
            return;
        }

        let tableHtml = '';
        realApplications.slice(0, 10).forEach((app, index) => {
            // Generate AI analysis for real applications
            const aiEngine = new LoanScamAI();
            const aiReport = aiEngine.generateAIReport(app);
            
            const eligibilityStatus = aiReport.eligibility.eligible ? 'eligible' : 'rejected';
            const fraudRisk = aiReport.fraud.level;
            const date = app.createdAt ? new Date(app.createdAt).toLocaleDateString() : new Date().toLocaleDateString();
            
            tableHtml += `
                <tr>
                    <td>APP${(index + 1).toString().padStart(3, '0')}</td>
                    <td>${app['scheme-type'] ? app['scheme-type'].replace('-', ' ') : 'N/A'}</td>
                    <td>${app.district || 'N/A'}</td>
                    <td>₹${app['loan-amount'] ? parseInt(app['loan-amount']).toLocaleString() : '0'}</td>
                    <td><span class="status-badge status-${eligibilityStatus}">${eligibilityStatus.toUpperCase()}</span></td>
                    <td><span class="status-badge risk-${fraudRisk}">${fraudRisk.toUpperCase()}</span></td>
                    <td>${date}</td>
                    <td>
                        <button onclick="viewRealApplication(${index})" class="btn" style="padding: 0.25rem 0.5rem; font-size: 0.875rem; background: #007bff; color: white; border: none; border-radius: 4px;">View</button>
                    </td>
                </tr>
            `;
        });
        
        tbody.innerHTML = tableHtml;
    }
    
    showNoDataMessage() {
        // Always show current counts, even if zero
        const realApplications = this.getRealApplications();
        const analytics = this.calculateRealAnalytics(realApplications);
        
        document.getElementById('total-applications').textContent = analytics.totalApplications;
        document.getElementById('eligible-applications').textContent = analytics.eligibleApplications;
        document.getElementById('fraud-attempts').textContent = analytics.fraudAttempts;
        document.getElementById('high-risk-fraud').textContent = analytics.highRiskFraud;
        
        if (analytics.totalApplications === 0) {
            document.getElementById('scheme-chart').innerHTML = '<p style="color: #1a1a1a !important; font-size: 16px; font-weight: 600; text-align: center;">No applications submitted yet</p>';
            document.getElementById('district-chart').innerHTML = '<p style="color: #1a1a1a !important; font-size: 16px; font-weight: 600; text-align: center;">No applications submitted yet</p>';
            document.getElementById('fraud-trends').innerHTML = '<p style="color: #1a1a1a !important; font-size: 15px; font-weight: 600;">No applications to analyze</p>';
        }
    }

    updateFraudTrends(fraudTrends) {
        const trendsDiv = document.getElementById('fraud-trends');
        
        const riskDistribution = fraudTrends.riskDistribution;
        const total = riskDistribution.low + riskDistribution.medium + riskDistribution.high;
        
        if (total === 0) {
            trendsDiv.innerHTML = '<p>No fraud cases detected yet.</p>';
            return;
        }
        
        const lowPercent = Math.round((riskDistribution.low / total) * 100);
        const mediumPercent = Math.round((riskDistribution.medium / total) * 100);
        const highPercent = Math.round((riskDistribution.high / total) * 100);
        
        trendsDiv.innerHTML = `
            <div style="margin-bottom: 1rem;">
                <strong style="color: #1a1a1a !important; font-size: 14px;">Risk Distribution:</strong>
            </div>
            <div style="margin-bottom: 0.5rem;">
                <span style="color: #1a1a1a !important; font-weight: 600;">Low Risk:</span> <span style="color: #1a1a1a !important;">${riskDistribution.low} (${lowPercent}%)</span>
            </div>
            <div style="margin-bottom: 0.5rem;">
                <span style="color: #1a1a1a !important; font-weight: 600;">Medium Risk:</span> <span style="color: #1a1a1a !important;">${riskDistribution.medium} (${mediumPercent}%)</span>
            </div>
            <div style="margin-bottom: 0.5rem;">
                <span style="color: #1a1a1a !important; font-weight: 600;">High Risk:</span> <span style="color: #1a1a1a !important;">${riskDistribution.high} (${highPercent}%)</span>
            </div>
            <div style="background: #e9ecef; height: 20px; border-radius: 10px; margin-top: 1rem; overflow: hidden;">
                <div style="display: flex; height: 100%;">
                    <div style="background: #17a2b8; width: ${lowPercent}%;"></div>
                    <div style="background: #ffc107; width: ${mediumPercent}%;"></div>
                    <div style="background: #dc3545; width: ${highPercent}%;"></div>
                </div>
            </div>
        `;
    }

    setupEventListeners() {
        // Add any additional event listeners here
        window.viewApplication = (applicationId) => {
            this.viewApplicationDetails(applicationId);
        };
        
        window.viewRealApplication = (index) => {
            this.viewRealApplicationDetails(index);
        };
        
        window.logout = () => {
            if (confirm('Are you sure you want to logout?')) {
                window.location.href = 'login.html';
            }
        };
        
        window.refreshDashboard = () => {
            this.loadDashboardData();
        };
    }

    async viewApplicationDetails(applicationId) {
        const application = this.backend.database.applications.get(applicationId);
        
        if (!application) {
            alert('Application not found');
            return;
        }
        
        const details = `
Application Details:
==================
ID: ${application.id}
Applicant Age: ${application.age}
Gender: ${application.gender}
District: ${application.district}
Occupation: ${application.occupation}
Income: ₹${parseInt(application.income).toLocaleString()}
Scheme: ${application['scheme-type']}
Requested Amount: ₹${parseInt(application['loan-amount']).toLocaleString()}

AI Analysis:
============
Eligibility: ${application.aiReport.eligibility.eligible ? 'ELIGIBLE' : 'NOT ELIGIBLE'}
Eligibility Score: ${application.aiReport.eligibility.score}/100
Fraud Risk: ${application.aiReport.fraud.level.toUpperCase()} (${application.aiReport.fraud.score}/100)

${application.aiReport.fraud.flags.length > 0 ? 
    'Risk Factors:\n' + application.aiReport.fraud.flags.map(f => '- ' + f).join('\n') : ''}

Created: ${new Date(application.createdAt).toLocaleString()}
        `;
        
        alert(details);
    }
    
    viewRealApplicationDetails(index) {
        const realApplications = this.getRealApplications();
        const application = realApplications[index];
        
        if (!application) {
            alert('Application not found');
            return;
        }
        
        // Generate AI analysis
        const aiEngine = new LoanScamAI();
        const aiReport = aiEngine.generateAIReport(application);
        
        const details = `
Real Application Details:
========================
Application ID: APP${(index + 1).toString().padStart(3, '0')}
Applicant Age: ${application.age || 'N/A'}
Gender: ${application.gender || 'N/A'}
District: ${application.district || 'N/A'}
Occupation: ${application.occupation || 'N/A'}
Income: ₹${application.income ? parseInt(application.income).toLocaleString() : '0'}
Scheme: ${application['scheme-type'] || 'N/A'}
Requested Amount: ₹${application['loan-amount'] ? parseInt(application['loan-amount']).toLocaleString() : '0'}

AI Analysis:
============
Eligibility: ${aiReport.eligibility.eligible ? 'ELIGIBLE' : 'NOT ELIGIBLE'}
Eligibility Score: ${aiReport.eligibility.score}/100
Fraud Risk: ${aiReport.fraud.level.toUpperCase()} (${aiReport.fraud.score}/100)

${aiReport.fraud.flags.length > 0 ? 
    'Risk Factors:\n' + aiReport.fraud.flags.map(f => '- ' + f).join('\n') : ''}

Submitted: ${application.createdAt ? new Date(application.createdAt).toLocaleString() : 'Recently'}
        `;
        
        alert(details);
    }

    startAutoRefresh() {
        setInterval(() => {
            this.loadDashboardData();
        }, this.refreshInterval);
    }
}

// Initialize dashboard when page loads
document.addEventListener('DOMContentLoaded', function() {
    new AdminDashboard();
});