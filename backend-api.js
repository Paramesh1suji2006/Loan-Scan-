// Backend API Structure for LoanScam (Node.js/Express simulation)
class LoanScamBackend {
    constructor() {
        this.database = {
            users: new Map(),
            applications: new Map(),
            schemes: new Map(),
            fraudReports: new Map()
        };
        this.initializeSchemeDatabase();
    }

    initializeSchemeDatabase() {
        const schemes = [
            {
                id: 'TN001',
                name: 'Kalvi Thittam Education Loan',
                type: 'education-loan',
                department: 'School Education Department',
                maxAmount: 1000000,
                interestRate: 4.0,
                tenure: 15,
                eligibility: {
                    minAge: 18,
                    maxAge: 35,
                    maxIncome: 800000,
                    documents: ['Income Certificate', 'Admission Letter', 'Caste Certificate']
                }
            },
            {
                id: 'TN002',
                name: 'Mudhalvar Kalaignar Business Loan',
                type: 'business-loan',
                department: 'Industries Department',
                maxAmount: 5000000,
                interestRate: 6.5,
                tenure: 10,
                eligibility: {
                    minAge: 21,
                    maxAge: 65,
                    minIncome: 200000,
                    documents: ['Business Plan', 'Income Certificate', 'GST Registration']
                }
            },
            {
                id: 'TN003',
                name: 'Mahalir Thittam Women SHG',
                type: 'women-sgh',
                department: 'Rural Development Department',
                maxAmount: 500000,
                interestRate: 3.0,
                tenure: 7,
                eligibility: {
                    minAge: 18,
                    maxAge: 60,
                    maxIncome: 300000,
                    gender: 'female',
                    documents: ['SHG Certificate', 'Income Certificate', 'Bank Statement']
                }
            }
        ];

        schemes.forEach(scheme => {
            this.database.schemes.set(scheme.id, scheme);
        });
    }

    // User Authentication API
    async registerUser(userData) {
        try {
            const userId = this.generateId('USER');
            const hashedPassword = this.hashPassword(userData.password);
            
            const user = {
                id: userId,
                name: userData.name,
                email: userData.email,
                password: hashedPassword,
                createdAt: new Date().toISOString(),
                isVerified: false,
                applications: []
            };
            
            this.database.users.set(userId, user);
            
            return {
                success: true,
                message: 'User registered successfully',
                userId: userId
            };
        } catch (error) {
            return {
                success: false,
                message: 'Registration failed',
                error: error.message
            };
        }
    }

    async loginUser(email, password) {
        try {
            const user = Array.from(this.database.users.values())
                .find(u => u.email === email);
            
            if (!user || !this.verifyPassword(password, user.password)) {
                return {
                    success: false,
                    message: 'Invalid credentials'
                };
            }
            
            const token = this.generateToken(user.id);
            
            return {
                success: true,
                message: 'Login successful',
                token: token,
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email
                }
            };
        } catch (error) {
            return {
                success: false,
                message: 'Login failed',
                error: error.message
            };
        }
    }

    // Eligibility Check API
    async checkEligibility(applicationData) {
        try {
            const applicationId = this.generateId('APP');
            
            // Initialize AI Engine
            const aiEngine = new LoanScamAI();
            const aiReport = aiEngine.generateAIReport(applicationData);
            
            // Store application
            const application = {
                id: applicationId,
                ...applicationData,
                aiReport: aiReport,
                status: 'pending',
                createdAt: new Date().toISOString(),
                lastUpdated: new Date().toISOString()
            };
            
            this.database.applications.set(applicationId, application);
            
            // Log fraud attempts
            if (aiReport.fraud.level === 'high') {
                await this.logFraudAttempt(applicationId, aiReport.fraud);
            }
            
            return {
                success: true,
                applicationId: applicationId,
                result: aiReport
            };
        } catch (error) {
            return {
                success: false,
                message: 'Eligibility check failed',
                error: error.message
            };
        }
    }

    // Fraud Detection API
    async logFraudAttempt(applicationId, fraudData) {
        const fraudId = this.generateId('FRAUD');
        
        const fraudReport = {
            id: fraudId,
            applicationId: applicationId,
            riskLevel: fraudData.level,
            riskScore: fraudData.score,
            flags: fraudData.flags,
            recommendation: fraudData.recommendation,
            reportedAt: new Date().toISOString(),
            status: 'under_investigation'
        };
        
        this.database.fraudReports.set(fraudId, fraudReport);
        
        // Notify authorities for high-risk cases
        if (fraudData.score >= 80) {
            await this.notifyAuthorities(fraudReport);
        }
        
        return fraudId;
    }

    // Scheme Management API
    async getSchemes(filters = {}) {
        let schemes = Array.from(this.database.schemes.values());
        
        if (filters.type) {
            schemes = schemes.filter(s => s.type === filters.type);
        }
        
        if (filters.maxAmount) {
            schemes = schemes.filter(s => s.maxAmount <= filters.maxAmount);
        }
        
        if (filters.department) {
            schemes = schemes.filter(s => s.department === filters.department);
        }
        
        return {
            success: true,
            schemes: schemes,
            count: schemes.length
        };
    }

    async getSchemeById(schemeId) {
        const scheme = this.database.schemes.get(schemeId);
        
        if (!scheme) {
            return {
                success: false,
                message: 'Scheme not found'
            };
        }
        
        return {
            success: true,
            scheme: scheme
        };
    }

    // Application Management API
    async getApplicationStatus(applicationId) {
        const application = this.database.applications.get(applicationId);
        
        if (!application) {
            return {
                success: false,
                message: 'Application not found'
            };
        }
        
        return {
            success: true,
            application: {
                id: application.id,
                status: application.status,
                createdAt: application.createdAt,
                lastUpdated: application.lastUpdated,
                eligibilityResult: application.aiReport.eligibility,
                fraudAnalysis: application.aiReport.fraud
            }
        };
    }

    async updateApplicationStatus(applicationId, newStatus, remarks = '') {
        const application = this.database.applications.get(applicationId);
        
        if (!application) {
            return {
                success: false,
                message: 'Application not found'
            };
        }
        
        application.status = newStatus;
        application.lastUpdated = new Date().toISOString();
        application.remarks = remarks;
        
        this.database.applications.set(applicationId, application);
        
        return {
            success: true,
            message: 'Application status updated',
            application: application
        };
    }

    // Analytics API
    async getAnalytics(dateRange = {}) {
        const applications = Array.from(this.database.applications.values());
        const fraudReports = Array.from(this.database.fraudReports.values());
        
        const analytics = {
            totalApplications: applications.length,
            eligibleApplications: applications.filter(app => app.aiReport.eligibility.eligible).length,
            fraudAttempts: fraudReports.length,
            highRiskFraud: fraudReports.filter(fraud => fraud.riskLevel === 'high').length,
            schemeWiseStats: this.getSchemeWiseStats(applications),
            districtWiseStats: this.getDistrictWiseStats(applications),
            fraudTrends: this.getFraudTrends(fraudReports)
        };
        
        return {
            success: true,
            analytics: analytics,
            generatedAt: new Date().toISOString()
        };
    }

    // Utility Methods
    generateId(prefix) {
        return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    hashPassword(password) {
        // Simplified hash (use bcrypt in production)
        return btoa(password + 'salt');
    }

    verifyPassword(password, hash) {
        return btoa(password + 'salt') === hash;
    }

    generateToken(userId) {
        // Simplified token (use JWT in production)
        return btoa(JSON.stringify({ userId, exp: Date.now() + 86400000 }));
    }

    getSchemeWiseStats(applications) {
        const stats = {};
        applications.forEach(app => {
            const scheme = app['scheme-type'];
            if (!stats[scheme]) {
                stats[scheme] = { total: 0, eligible: 0, fraudulent: 0 };
            }
            stats[scheme].total++;
            if (app.aiReport.eligibility.eligible) stats[scheme].eligible++;
            if (app.aiReport.fraud.level === 'high') stats[scheme].fraudulent++;
        });
        return stats;
    }

    getDistrictWiseStats(applications) {
        const stats = {};
        applications.forEach(app => {
            const district = app.district;
            if (!stats[district]) {
                stats[district] = { total: 0, eligible: 0, avgScore: 0 };
            }
            stats[district].total++;
            if (app.aiReport.eligibility.eligible) stats[district].eligible++;
            stats[district].avgScore += app.aiReport.eligibility.score;
        });
        
        // Calculate average scores
        Object.keys(stats).forEach(district => {
            stats[district].avgScore = Math.round(stats[district].avgScore / stats[district].total);
        });
        
        return stats;
    }

    getFraudTrends(fraudReports) {
        const trends = {
            daily: {},
            patterns: {},
            riskDistribution: { low: 0, medium: 0, high: 0 }
        };
        
        fraudReports.forEach(fraud => {
            const date = fraud.reportedAt.split('T')[0];
            trends.daily[date] = (trends.daily[date] || 0) + 1;
            trends.riskDistribution[fraud.riskLevel]++;
        });
        
        return trends;
    }

    async notifyAuthorities(fraudReport) {
        // Simulate notification to authorities
        console.log(`HIGH RISK FRAUD DETECTED: ${fraudReport.id}`);
        console.log(`Risk Score: ${fraudReport.riskScore}/100`);
        console.log(`Flags: ${fraudReport.flags.join(', ')}`);
        
        // In production, this would send emails/SMS to relevant authorities
        return true;
    }

    // Clear all registered accounts
    async clearAllAccounts() {
        const userCount = this.database.users.size;
        this.database.users.clear();
        
        return {
            success: true,
            message: `All ${userCount} registered accounts have been deleted`,
            deletedCount: userCount
        };
    }
}

// Export for use
window.LoanScamBackend = LoanScamBackend;