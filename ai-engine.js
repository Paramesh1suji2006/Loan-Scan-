// Advanced AI Engine for LoanScam
class LoanScamAI {
    constructor() {
        this.schemeDatabase = this.initializeSchemes();
        this.fraudPatterns = this.initializeFraudPatterns();
        this.eligibilityRules = this.initializeEligibilityRules();
    }

    initializeSchemes() {
        return {
            'education-loan': {
                name: 'Kalvi Thittam Education Loan',
                maxAmount: 1000000,
                minAge: 18,
                maxAge: 35,
                maxIncome: 800000,
                requiredDocs: ['Income Certificate', 'Admission Letter', 'Caste Certificate'],
                priority: ['student', 'unemployed']
            },
            'business-loan': {
                name: 'Mudhalvar Kalaignar Business Loan',
                maxAmount: 5000000,
                minAge: 21,
                maxAge: 65,
                minIncome: 200000,
                requiredDocs: ['Business Plan', 'Income Certificate', 'GST Registration'],
                priority: ['business', 'unemployed']
            },
            'housing-loan': {
                name: 'Periyar Ninaivu Housing Scheme',
                maxAmount: 2500000,
                minAge: 21,
                maxAge: 60,
                minIncome: 300000,
                requiredDocs: ['Income Certificate', 'Property Documents', 'Employment Certificate'],
                priority: ['employee', 'business']
            },
            'agriculture-loan': {
                name: 'Uzhavar Sandhai Agriculture Loan',
                maxAmount: 1500000,
                minAge: 18,
                maxAge: 70,
                maxIncome: 500000,
                requiredDocs: ['Land Documents', 'Farmer Certificate', 'Crop Plan'],
                priority: ['farmer']
            },
            'women-sgh': {
                name: 'Mahalir Thittam Women SHG',
                maxAmount: 500000,
                minAge: 18,
                maxAge: 60,
                maxIncome: 300000,
                requiredDocs: ['SHG Certificate', 'Income Certificate', 'Bank Statement'],
                priority: ['female']
            },
            'free-laptop': {
                name: 'Free Laptop Scheme',
                maxAmount: 50000,
                minAge: 16,
                maxAge: 25,
                maxIncome: 200000,
                requiredDocs: ['Student Certificate', 'Income Certificate', 'Academic Records'],
                priority: ['student']
            }
        };
    }

    initializeFraudPatterns() {
        return [
            {
                pattern: 'income_loan_ratio',
                threshold: 10,
                weight: 0.4,
                description: 'Loan amount exceeds 10x annual income'
            },
            {
                pattern: 'age_scheme_mismatch',
                weight: 0.3,
                description: 'Age doesn\'t match typical scheme applicant profile'
            },
            {
                pattern: 'occupation_scheme_mismatch',
                weight: 0.2,
                description: 'Occupation doesn\'t align with scheme purpose'
            },
            {
                pattern: 'suspicious_income_pattern',
                weight: 0.1,
                description: 'Income pattern appears unusual for declared occupation'
            }
        ];
    }

    initializeEligibilityRules() {
        return {
            'education-loan': (data) => {
                const age = parseInt(data.age);
                const income = parseInt(data.income);
                const amount = parseInt(data['loan-amount']);
                
                return {
                    eligible: age >= 18 && age <= 35 && income <= 800000 && amount <= 1000000,
                    score: this.calculateEligibilityScore(data, 'education-loan'),
                    reasons: this.getDetailedReasons(data, 'education-loan')
                };
            },
            'business-loan': (data) => {
                const age = parseInt(data.age);
                const income = parseInt(data.income);
                const amount = parseInt(data['loan-amount']);
                
                return {
                    eligible: age >= 21 && age <= 65 && income >= 200000 && amount <= 5000000,
                    score: this.calculateEligibilityScore(data, 'business-loan'),
                    reasons: this.getDetailedReasons(data, 'business-loan')
                };
            },
            'housing-loan': (data) => {
                const age = parseInt(data.age);
                const income = parseInt(data.income);
                const amount = parseInt(data['loan-amount']);
                
                return {
                    eligible: age >= 21 && age <= 60 && income >= 300000 && amount <= 2500000,
                    score: this.calculateEligibilityScore(data, 'housing-loan'),
                    reasons: this.getDetailedReasons(data, 'housing-loan')
                };
            },
            'agriculture-loan': (data) => {
                const age = parseInt(data.age);
                const income = parseInt(data.income);
                const amount = parseInt(data['loan-amount']);
                
                return {
                    eligible: data.occupation === 'farmer' && age >= 18 && age <= 70 && income <= 500000 && amount <= 1500000,
                    score: this.calculateEligibilityScore(data, 'agriculture-loan'),
                    reasons: this.getDetailedReasons(data, 'agriculture-loan')
                };
            },
            'women-sgh': (data) => {
                const age = parseInt(data.age);
                const income = parseInt(data.income);
                const amount = parseInt(data['loan-amount']);
                
                return {
                    eligible: data.gender === 'female' && age >= 18 && age <= 60 && income <= 300000 && amount <= 500000,
                    score: this.calculateEligibilityScore(data, 'women-sgh'),
                    reasons: this.getDetailedReasons(data, 'women-sgh')
                };
            },
            'free-laptop': (data) => {
                const age = parseInt(data.age);
                const income = parseInt(data.income);
                const amount = parseInt(data['loan-amount']);
                
                return {
                    eligible: data.occupation === 'student' && age >= 16 && age <= 25 && income <= 200000 && amount <= 50000,
                    score: this.calculateEligibilityScore(data, 'free-laptop'),
                    reasons: this.getDetailedReasons(data, 'free-laptop')
                };
            }
        };
    }

    calculateEligibilityScore(data, schemeType) {
        const scheme = this.schemeDatabase[schemeType];
        let score = 0;
        
        const age = parseInt(data.age);
        const income = parseInt(data.income);
        const amount = parseInt(data['loan-amount']);
        
        // Age score (30%)
        if (age >= scheme.minAge && age <= scheme.maxAge) {
            score += 30;
        }
        
        // Income score (25%)
        if (scheme.minIncome && income >= scheme.minIncome) {
            score += 25;
        } else if (scheme.maxIncome && income <= scheme.maxIncome) {
            score += 25;
        }
        
        // Amount score (20%)
        if (amount <= scheme.maxAmount) {
            score += 20;
        }
        
        // Occupation match (15%)
        if (scheme.priority.includes(data.occupation) || scheme.priority.includes(data.gender)) {
            score += 15;
        }
        
        // District priority (10%)
        const priorityDistricts = ['salem', 'erode', 'madurai', 'tirunelveli'];
        if (priorityDistricts.includes(data.district)) {
            score += 10;
        }
        
        return Math.min(score, 100);
    }

    getDetailedReasons(data, schemeType) {
        const scheme = this.schemeDatabase[schemeType];
        const reasons = [];
        
        const age = parseInt(data.age);
        const income = parseInt(data.income);
        const amount = parseInt(data['loan-amount']);
        
        if (age < scheme.minAge || age > scheme.maxAge) {
            reasons.push(`Age must be between ${scheme.minAge} and ${scheme.maxAge} years`);
        }
        
        if (scheme.minIncome && income < scheme.minIncome) {
            reasons.push(`Minimum income requirement: ₹${scheme.minIncome.toLocaleString()}`);
        }
        
        if (scheme.maxIncome && income > scheme.maxIncome) {
            reasons.push(`Maximum income limit: ₹${scheme.maxIncome.toLocaleString()}`);
        }
        
        if (amount > scheme.maxAmount) {
            reasons.push(`Maximum loan amount: ₹${scheme.maxAmount.toLocaleString()}`);
        }
        
        if (!scheme.priority.includes(data.occupation) && !scheme.priority.includes(data.gender)) {
            reasons.push(`This scheme is primarily for: ${scheme.priority.join(', ')}`);
        }
        
        return reasons;
    }

    detectFraud(data) {
        const schemeType = data['scheme-type'];
        const scheme = this.schemeDatabase[schemeType];
        
        if (!scheme) {
            return {
                score: 100,
                level: 'fraud',
                flags: ['Unknown scheme - potential fraud'],
                recommendation: 'FRAUD DETECTED: This scheme does not exist in our database',
                needsAdditionalInfo: false
            };
        }
        
        // Check if application matches legitimate scheme criteria
        const legitimacyCheck = this.checkLegitimateScheme(data, scheme);
        
        if (legitimacyCheck.isLegitimate) {
            return {
                score: 0,
                level: 'safe',
                flags: ['Application matches legitimate scheme criteria'],
                recommendation: 'SAFE: Application matches existing loan scheme requirements',
                needsAdditionalInfo: false
            };
        }
        
        // Check if additional information could help
        if (legitimacyCheck.needsMoreInfo) {
            return {
                score: 50,
                level: 'verification',
                flags: legitimacyCheck.missingInfo,
                recommendation: 'Additional information required for verification',
                needsAdditionalInfo: true,
                requiredInfo: legitimacyCheck.requiredDocs
            };
        }
        
        // If clearly fraudulent
        return {
            score: 100,
            level: 'fraud',
            flags: legitimacyCheck.fraudIndicators,
            recommendation: 'FRAUD DETECTED: Application does not match any legitimate scheme criteria',
            needsAdditionalInfo: false
        };
    }
    
    checkLegitimateScheme(data, scheme) {
        const income = parseInt(data.income);
        const amount = parseInt(data['loan-amount']);
        const age = parseInt(data.age);
        
        const fraudIndicators = [];
        const missingInfo = [];
        const requiredDocs = [];
        let needsMoreInfo = false;
        
        // Check age criteria
        const ageValid = age >= scheme.minAge && age <= scheme.maxAge;
        if (!ageValid) {
            fraudIndicators.push(`Age ${age} outside scheme range (${scheme.minAge}-${scheme.maxAge})`);
        }
        
        // Check amount criteria
        const amountValid = amount <= scheme.maxAmount;
        if (!amountValid) {
            fraudIndicators.push(`Amount ₹${amount.toLocaleString()} exceeds scheme limit ₹${scheme.maxAmount.toLocaleString()}`);
        }
        
        // Check income criteria
        let incomeValid = true;
        if (scheme.minIncome && income < scheme.minIncome) {
            fraudIndicators.push(`Income below minimum requirement of ₹${scheme.minIncome.toLocaleString()}`);
            incomeValid = false;
        }
        if (scheme.maxIncome && income > scheme.maxIncome) {
            fraudIndicators.push(`Income exceeds maximum limit of ₹${scheme.maxIncome.toLocaleString()}`);
            incomeValid = false;
        }
        
        // Check profile match
        const profileValid = scheme.priority.includes(data.occupation) || scheme.priority.includes(data.gender);
        if (!profileValid) {
            fraudIndicators.push(`Applicant profile doesn't match scheme target: ${scheme.priority.join(', ')}`);
        }
        
        // If basic criteria fail, check if additional info could help
        if (!ageValid || !amountValid || !incomeValid || !profileValid) {
            // Check if minor issues that could be resolved with documentation
            if (ageValid && amountValid && (incomeValid || profileValid)) {
                needsMoreInfo = true;
                missingInfo.push('Income verification documents required');
                requiredDocs.push(...scheme.requiredDocs);
            }
            
            return {
                isLegitimate: false,
                needsMoreInfo: needsMoreInfo,
                fraudIndicators: fraudIndicators,
                missingInfo: missingInfo,
                requiredDocs: requiredDocs
            };
        }
        
        return {
            isLegitimate: true,
            needsMoreInfo: false,
            fraudIndicators: [],
            missingInfo: [],
            requiredDocs: []
        };
    }

    getFraudLevel(score) {
        if (score === 0) return 'safe';
        if (score === 100) return 'fraud';
        if (score === 50) return 'verification';
        if (score >= 60) return 'high';
        if (score >= 30) return 'medium';
        return 'low';
    }

    getFraudRecommendation(score) {
        if (score === 0) {
            return 'Application is SAFE - matches legitimate scheme criteria perfectly';
        } else if (score >= 60) {
            return 'FRAUD DETECTED - Application does not match legitimate scheme parameters';
        } else if (score >= 30) {
            return 'Suspicious application - requires additional verification';
        } else {
            return 'Low risk - proceed with standard verification';
        }
    }

    getAlternativeSchemes(data, currentScheme) {
        const alternatives = [];
        const income = parseInt(data.income);
        const age = parseInt(data.age);
        const amount = parseInt(data['loan-amount']);
        
        // Priority 1: Profile-based recommendations (TOP PRIORITY)
        
        // For Students
        if (data.occupation === 'student') {
            alternatives.push({
                scheme: 'free-laptop',
                name: 'Free Laptop Scheme',
                description: 'Free laptops for students - no loan required',
                eligibility: 'Students, Age 16-25, Income < ₹2,00,000',
                amount: '₹50,000 value',
                priority: 1
            });
            if (age >= 18 && age <= 35) {
                alternatives.push({
                    scheme: 'skill-development',
                    name: 'Tamil Nadu Skill Development Mission',
                    description: 'Skill training with stipend for employment',
                    eligibility: 'Age 18-35, Unemployed youth',
                    amount: '₹1,500/month stipend',
                    priority: 1
                });
            }
        }
        
        // For Women
        if (data.gender === 'female') {
            if (age >= 18 && age <= 60 && income <= 300000) {
                alternatives.push({
                    scheme: 'women-sgh',
                    name: 'Mahalir Thittam Women SHG',
                    description: 'Self-help group loans for women entrepreneurs',
                    eligibility: 'Women, Age 18-60, Income < ₹3,00,000',
                    amount: 'Up to ₹5,00,000 at 3% interest',
                    priority: 1
                });
            }
            if (age >= 18 && age <= 40) {
                alternatives.push({
                    scheme: 'two-wheeler',
                    name: 'Amma Two Wheeler Scheme',
                    description: 'Vehicle subsidy for working women',
                    eligibility: 'Women 18-40, Employment proof',
                    amount: '₹25,000 subsidy',
                    priority: 1
                });
            }
            if (age >= 18 && age <= 59) {
                alternatives.push({
                    scheme: 'magalir-urimai',
                    name: 'Kalaignar Magalir Urimai Thogai',
                    description: 'Monthly cash transfer for women',
                    eligibility: 'Women heads of family, Age 18-59',
                    amount: '₹1,000/month',
                    priority: 1
                });
            }
        }
        
        // For Farmers
        if (data.occupation === 'farmer') {
            alternatives.push({
                scheme: 'solar-greenhouse',
                name: 'Solar Powered Green House Scheme',
                description: 'Subsidized greenhouse farming setup',
                eligibility: 'Farmers with land ownership, Min 0.25 acres',
                amount: '50% subsidy up to ₹56,000',
                priority: 1
            });
            alternatives.push({
                scheme: 'nagar-guarantee',
                name: 'Kalaignar Nagar Guarantee Scheme',
                description: '100 days employment guarantee',
                eligibility: 'Rural households, Age 18+',
                amount: '₹331/day for 100 days',
                priority: 1
            });
        }
        
        // For Business/Entrepreneurs
        if (data.occupation === 'business' || data.occupation === 'unemployed') {
            if (age >= 18 && age <= 45) {
                alternatives.push({
                    scheme: 'startup-policy',
                    name: 'Tamil Nadu Startup Policy',
                    description: 'Funding and incubation for tech startups',
                    eligibility: 'Age 18-45, Innovative business idea',
                    amount: 'Up to ₹35,00,000',
                    priority: 1
                });
            }
            if (age >= 21 && age <= 50) {
                alternatives.push({
                    scheme: 'ambedkar-business',
                    name: 'Annal Ambedkar Business Champions',
                    description: 'Business loans for SC/ST entrepreneurs',
                    eligibility: 'SC/ST community, Age 21-50',
                    amount: 'Up to ₹10,00,000 with 25% subsidy',
                    priority: 1
                });
            }
        }
        
        // For Senior Citizens
        if (age >= 60 && income <= 200000) {
            alternatives.push({
                scheme: 'old-age-pension',
                name: 'Old Age Pension Scheme',
                description: 'Monthly pension for senior citizens',
                eligibility: 'Age 60+, Income < ₹2,00,000',
                amount: '₹1,000/month',
                priority: 1
            });
        }
        
        // For Low Income Housing
        if (income <= 150000) {
            alternatives.push({
                scheme: 'urban-development',
                name: 'Kalaignar Urban Development Scheme',
                description: 'Housing grants for urban poor families',
                eligibility: 'Urban residents, Income < ₹1,50,000',
                amount: '₹4,00,000 grant',
                priority: 2
            });
        }
        
        if (income <= 120000) {
            alternatives.push({
                scheme: 'kanavu-illam',
                name: 'Kalaignar Kanavu Illam Scheme',
                description: 'Housing assistance for landless rural poor',
                eligibility: 'Landless families, Income < ₹1,20,000',
                amount: '₹3,00,000 grant',
                priority: 2
            });
        }
        
        // Sort by priority (1 = highest) and remove duplicates
        const uniqueAlternatives = alternatives.filter((alt, index, self) => 
            alt.scheme !== currentScheme && 
            index === self.findIndex(a => a.scheme === alt.scheme)
        );
        
        // Sort by priority and return top 4
        return uniqueAlternatives
            .sort((a, b) => (a.priority || 3) - (b.priority || 3))
            .slice(0, 4);
    }

    generateAIReport(data) {
        const schemeType = data['scheme-type'];
        const eligibilityResult = this.eligibilityRules[schemeType] ? 
            this.eligibilityRules[schemeType](data) : 
            { eligible: false, score: 0, reasons: ['Scheme not found'] };
        
        const fraudAnalysis = this.detectFraud(data);
        const alternatives = this.getAlternativeSchemes(data, schemeType);
        
        return {
            eligibility: eligibilityResult,
            fraud: fraudAnalysis,
            alternatives: alternatives,
            scheme: this.schemeDatabase[schemeType] || { name: 'Unknown Scheme' },
            timestamp: new Date().toISOString()
        };
    }
}

// Export for use in other files
window.LoanScamAI = LoanScamAI;