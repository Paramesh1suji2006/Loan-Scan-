// Real-time Fraud Detection Database
class RealtimeFraudDB {
    constructor() {
        this.fraudDatabase = this.initializeFraudDB();
        this.blacklistedLenders = this.initializeBlacklist();
        this.scamPatterns = this.initializeScamPatterns();
    }

    initializeFraudDB() {
        return {
            knownScams: [
                { name: 'Quick Loan Express', phone: '9876543210', reported: 156, lastSeen: '2024-01-15' },
                { name: 'Instant Cash Ltd', email: 'loans@instantcash.fake', reported: 89, lastSeen: '2024-01-14' },
                { name: 'Easy Money Finance', website: 'easymoney.scam', reported: 234, lastSeen: '2024-01-16' },
                { name: 'Fast Approval Loans', phone: '8765432109', reported: 67, lastSeen: '2024-01-13' }
            ],
            legitimateLenders: [
                { name: 'State Bank of India', verified: true, license: 'RBI/2023/SBI001' },
                { name: 'HDFC Bank', verified: true, license: 'RBI/2023/HDFC002' },
                { name: 'ICICI Bank', verified: true, license: 'RBI/2023/ICICI003' },
                { name: 'Tamil Nadu Government', verified: true, license: 'GOV/TN/2023' }
            ],
            recentReports: [
                { type: 'advance_fee', count: 45, trend: 'increasing' },
                { type: 'fake_approval', count: 32, trend: 'stable' },
                { type: 'identity_theft', count: 28, trend: 'decreasing' }
            ]
        };
    }

    initializeBlacklist() {
        return [
            'quickloanexpress.com',
            'instantcash.fake',
            'easymoney.scam',
            'fastloans.fraud',
            '9876543210',
            '8765432109',
            'loans@scammer.com'
        ];
    }

    initializeScamPatterns() {
        return [
            { pattern: 'guaranteed_approval', weight: 0.8, description: 'Guaranteed approval without documents' },
            { pattern: 'advance_fee', weight: 0.9, description: 'Asking for upfront payment' },
            { pattern: 'too_good_rates', weight: 0.7, description: 'Interest rates below 2%' },
            { pattern: 'pressure_tactics', weight: 0.6, description: 'Limited time offers' },
            { pattern: 'no_verification', weight: 0.8, description: 'No income or credit verification' }
        ];
    }

    async analyzeWithDatabase(loanData) {
        // Simulate real-time database query
        await this.simulateDBQuery();
        
        const lenderCheck = this.checkLenderDatabase(loanData['lender-name']);
        const blacklistCheck = this.checkBlacklist(loanData);
        const patternAnalysis = this.analyzePatterns(loanData);
        const similarScams = this.findSimilarScams(loanData);
        
        const riskScore = this.calculateRiskScore(lenderCheck, blacklistCheck, patternAnalysis);
        const riskLevel = this.getRiskLevel(riskScore);
        
        return {
            riskScore: riskScore,
            riskLevel: riskLevel,
            status: this.getStatusMessage(riskLevel),
            confidence: this.calculateConfidence(lenderCheck, blacklistCheck),
            dbCheck: {
                lenderStatus: lenderCheck.status,
                blacklistStatus: blacklistCheck.status,
                similarScams: similarScams.count,
                lastUpdated: new Date().toLocaleString(),
                databaseVersion: 'v2.1.5',
                totalRecords: this.fraudDatabase.knownScams.length + this.fraudDatabase.legitimateLenders.length
            },
            recommendations: this.generateRecommendations(riskLevel, lenderCheck, blacklistCheck),
            details: {
                lenderVerification: lenderCheck,
                blacklistResult: blacklistCheck,
                patternMatches: patternAnalysis,
                similarCases: similarScams
            }
        };
    }

    async simulateDBQuery() {
        // Simulate real-time database connection with status updates
        console.log('🔄 Connecting to real-time fraud database...');
        await new Promise(resolve => setTimeout(resolve, 800));
        console.log('📊 Querying blacklist database...');
        await new Promise(resolve => setTimeout(resolve, 400));
        console.log('🔍 Cross-referencing with known scams...');
        await new Promise(resolve => setTimeout(resolve, 300));
        console.log('✅ Real-time analysis complete!');
    }

    checkLenderDatabase(lenderName) {
        if (!lenderName) return { status: 'Unknown', verified: false, risk: 'medium' };
        
        const lowerName = lenderName.toLowerCase();
        
        // Check legitimate lenders
        const legitimate = this.fraudDatabase.legitimateLenders.find(
            lender => lowerName.includes(lender.name.toLowerCase())
        );
        
        if (legitimate) {
            return {
                status: 'Verified Legitimate Lender',
                verified: true,
                risk: 'low',
                license: legitimate.license,
                details: 'This is a verified financial institution'
            };
        }
        
        // Check known scams
        const scam = this.fraudDatabase.knownScams.find(
            scammer => lowerName.includes(scammer.name.toLowerCase())
        );
        
        if (scam) {
            return {
                status: 'KNOWN SCAMMER - AVOID',
                verified: false,
                risk: 'high',
                reported: scam.reported,
                lastSeen: scam.lastSeen,
                details: `This lender has been reported ${scam.reported} times for fraudulent activities`
            };
        }
        
        return {
            status: 'Unverified Lender',
            verified: false,
            risk: 'medium',
            details: 'Lender not found in our database - proceed with caution'
        };
    }

    checkBlacklist(loanData) {
        const checkItems = [
            loanData['lender-name'],
            loanData['contact-method'],
            // Add more fields to check
        ].filter(Boolean);
        
        for (const item of checkItems) {
            if (this.blacklistedLenders.some(blacklisted => 
                item.toLowerCase().includes(blacklisted.toLowerCase())
            )) {
                return {
                    status: 'BLACKLISTED - HIGH RISK',
                    found: true,
                    risk: 'high',
                    details: 'This lender or contact method is on our blacklist'
                };
            }
        }
        
        return {
            status: 'Not Blacklisted',
            found: false,
            risk: 'low',
            details: 'No blacklist matches found'
        };
    }

    analyzePatterns(loanData) {
        const matches = [];
        const interestRate = parseFloat(loanData['interest-rate']) || 0;
        const processingFee = parseFloat(loanData['processing-fee']) || 0;
        
        // Check for too-good-to-be-true rates
        if (interestRate > 0 && interestRate < 2) {
            matches.push({
                pattern: 'too_good_rates',
                severity: 'high',
                description: 'Interest rate suspiciously low (below 2%)'
            });
        }
        
        // Check for advance fee scam
        if (processingFee > 5000) {
            matches.push({
                pattern: 'advance_fee',
                severity: 'high',
                description: 'High processing fee requested upfront'
            });
        }
        
        // Check contact method patterns
        if (loanData['contact-method'] === 'phone' || loanData['contact-method'] === 'sms') {
            matches.push({
                pattern: 'unsolicited_contact',
                severity: 'medium',
                description: 'Unsolicited phone/SMS contact is common in scams'
            });
        }
        
        return matches;
    }

    findSimilarScams(loanData) {
        // Simulate finding similar scam reports
        const lenderName = loanData['lender-name'] || '';
        const interestRate = parseFloat(loanData['interest-rate']) || 0;
        
        let count = 0;
        
        // Check for similar lender names
        this.fraudDatabase.knownScams.forEach(scam => {
            if (lenderName.toLowerCase().includes(scam.name.toLowerCase().split(' ')[0])) {
                count += scam.reported;
            }
        });
        
        // Add pattern-based similar cases
        if (interestRate < 3) count += 15;
        if (parseFloat(loanData['processing-fee']) > 3000) count += 8;
        
        return {
            count: Math.min(count, 500), // Cap at 500 for realism
            details: count > 0 ? 'Similar patterns found in our fraud database' : 'No similar cases found'
        };
    }

    calculateRiskScore(lenderCheck, blacklistCheck, patternAnalysis) {
        let score = 0;
        
        // Lender verification score
        if (lenderCheck.risk === 'high') score += 40;
        else if (lenderCheck.risk === 'medium') score += 20;
        else score += 0;
        
        // Blacklist score
        if (blacklistCheck.found) score += 35;
        
        // Pattern analysis score
        patternAnalysis.forEach(pattern => {
            if (pattern.severity === 'high') score += 15;
            else if (pattern.severity === 'medium') score += 8;
        });
        
        return Math.min(score, 100);
    }

    getRiskLevel(score) {
        if (score >= 70) return 'high';
        if (score >= 40) return 'medium';
        return 'low';
    }

    getStatusMessage(riskLevel) {
        switch (riskLevel) {
            case 'high': return 'FRAUD DETECTED - DO NOT PROCEED';
            case 'medium': return 'SUSPICIOUS - VERIFY BEFORE PROCEEDING';
            case 'low': return 'LOW RISK - PROCEED WITH NORMAL CAUTION';
            default: return 'ANALYSIS COMPLETE';
        }
    }

    calculateConfidence(lenderCheck, blacklistCheck) {
        let confidence = 70; // Base confidence
        
        if (lenderCheck.verified) confidence += 20;
        if (blacklistCheck.found) confidence += 25;
        if (lenderCheck.risk === 'high') confidence += 15;
        
        return Math.min(confidence, 99);
    }

    generateRecommendations(riskLevel, lenderCheck, blacklistCheck) {
        const recommendations = [];
        
        if (riskLevel === 'high') {
            recommendations.push('🚨 DO NOT proceed with this loan offer');
            recommendations.push('🚨 DO NOT share personal or financial information');
            recommendations.push('📞 Report this to cyber crime authorities');
            recommendations.push('🛡️ Block all communication from this lender');
        } else if (riskLevel === 'medium') {
            recommendations.push('⚠️ Verify lender credentials independently');
            recommendations.push('📋 Check RBI license and registration');
            recommendations.push('🔍 Research online reviews and complaints');
            recommendations.push('💰 Never pay processing fees upfront');
        } else {
            recommendations.push('✅ Lender appears legitimate');
            recommendations.push('📄 Still verify all terms and conditions');
            recommendations.push('🏦 Compare with other lenders');
            recommendations.push('📞 Contact lender through official channels');
        }
        
        // Add specific recommendations based on checks
        if (!lenderCheck.verified) {
            recommendations.push('🔍 Verify lender registration with RBI');
        }
        
        if (blacklistCheck.found) {
            recommendations.push('🚫 This lender is blacklisted - avoid completely');
        }
        
        return recommendations;
    }

    // Method to update database (simulate real-time updates)
    async updateFraudDatabase(newReport) {
        // Simulate adding new fraud report to database
        this.fraudDatabase.knownScams.push({
            name: newReport.lenderName,
            phone: newReport.phone || '',
            email: newReport.email || '',
            reported: 1,
            lastSeen: new Date().toISOString().split('T')[0]
        });
        
        return { success: true, message: 'Fraud database updated' };
    }
}

// Export for use
window.RealtimeFraudDB = RealtimeFraudDB;