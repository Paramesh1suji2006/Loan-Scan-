// GenAI Report Generator for LoanScam
class GenAIReportGenerator {
    constructor() {
        this.schemeDatabase = this.initializeSchemes();
    }

    initializeSchemes() {
        return {
            'education-loan': {
                name: 'Kalvi Thittam Education Loan',
                maxAmount: 1000000,
                interestRate: 4.0,
                minIncome: 0,
                maxIncome: 800000,
                minAge: 18,
                maxAge: 35,
                documents: ['Income Certificate', 'Admission Letter', 'Caste Certificate', 'Bank Statement'],
                process: ['Online Application', 'Document Verification', 'Income Assessment', 'Approval & Disbursement']
            },
            'business-loan': {
                name: 'Mudhalvar Kalaignar Business Loan',
                maxAmount: 5000000,
                interestRate: 6.5,
                minIncome: 200000,
                maxIncome: 2000000,
                minAge: 21,
                maxAge: 65,
                documents: ['Business Plan', 'GST Registration', 'Income Certificate', 'Bank Statement'],
                process: ['Business Plan Submission', 'Financial Assessment', 'Collateral Verification', 'Loan Approval']
            },
            'housing-loan': {
                name: 'Periyar Ninaivu Housing Scheme',
                maxAmount: 2500000,
                interestRate: 7.0,
                minIncome: 300000,
                maxIncome: 1500000,
                minAge: 21,
                maxAge: 60,
                documents: ['Property Documents', 'Income Certificate', 'Employment Proof', 'Bank Statement'],
                process: ['Property Verification', 'Income Assessment', 'Legal Clearance', 'Loan Sanctioning']
            },
            'agriculture-loan': {
                name: 'Uzhavar Sandhai Agriculture Loan',
                maxAmount: 1500000,
                interestRate: 3.0,
                minIncome: 50000,
                maxIncome: 500000,
                minAge: 18,
                maxAge: 70,
                documents: ['Land Documents', 'Farmer Certificate', 'Crop Plan', 'Bank Statement'],
                process: ['Land Verification', 'Crop Assessment', 'Subsidy Calculation', 'Fund Release']
            },
            'women-sgh': {
                name: 'Mahalir Thittam Women SHG',
                maxAmount: 500000,
                interestRate: 3.0,
                minIncome: 0,
                maxIncome: 300000,
                minAge: 18,
                maxAge: 60,
                documents: ['SHG Certificate', 'Income Certificate', 'Group Resolution', 'Bank Statement'],
                process: ['SHG Verification', 'Group Assessment', 'Training Completion', 'Loan Disbursement']
            }
        };
    }

    async generateComprehensiveReport(userData) {
        const report = {
            applicantProfile: this.analyzeApplicantProfile(userData),
            recommendedSchemes: this.findSuitableSchemes(userData),
            eligibilityAnalysis: this.performEligibilityAnalysis(userData),
            applicationProcess: this.generateApplicationProcess(userData),
            documentChecklist: this.createDocumentChecklist(userData),
            financialProjection: this.calculateFinancialProjection(userData),
            riskAssessment: this.assessRisk(userData),
            alternativeOptions: this.suggestAlternatives(userData),
            generatedAt: new Date().toISOString()
        };

        return this.formatReport(report);
    }

    analyzeApplicantProfile(userData) {
        const income = parseInt(userData.income);
        const age = parseInt(userData.age);
        
        let incomeCategory = 'Low Income';
        if (income > 500000) incomeCategory = 'High Income';
        else if (income > 200000) incomeCategory = 'Middle Income';

        let ageCategory = 'Young Adult';
        if (age > 50) ageCategory = 'Senior';
        else if (age > 35) ageCategory = 'Middle Age';

        return {
            incomeCategory,
            ageCategory,
            occupation: userData.occupation,
            district: userData.district,
            riskProfile: this.calculateRiskProfile(userData)
        };
    }

    findSuitableSchemes(userData) {
        const income = parseInt(userData.income);
        const age = parseInt(userData.age);
        const suitableSchemes = [];

        Object.entries(this.schemeDatabase).forEach(([key, scheme]) => {
            const eligibilityScore = this.calculateEligibilityScore(userData, scheme);
            if (eligibilityScore > 60) {
                suitableSchemes.push({
                    schemeId: key,
                    schemeName: scheme.name,
                    eligibilityScore,
                    maxLoanAmount: scheme.maxAmount,
                    interestRate: scheme.interestRate,
                    recommendation: this.generateRecommendation(eligibilityScore, scheme)
                });
            }
        });

        return suitableSchemes.sort((a, b) => b.eligibilityScore - a.eligibilityScore);
    }

    calculateEligibilityScore(userData, scheme) {
        let score = 0;
        const income = parseInt(userData.income);
        const age = parseInt(userData.age);

        // Age eligibility (30 points)
        if (age >= scheme.minAge && age <= scheme.maxAge) {
            score += 30;
        } else if (Math.abs(age - scheme.minAge) <= 2 || Math.abs(age - scheme.maxAge) <= 2) {
            score += 15;
        }

        // Income eligibility (40 points)
        if (income >= scheme.minIncome && income <= scheme.maxIncome) {
            score += 40;
        } else if (income < scheme.minIncome) {
            score += Math.max(0, 20 - ((scheme.minIncome - income) / 10000));
        }

        // Occupation match (20 points)
        const occupationMatch = this.checkOccupationMatch(userData.occupation, scheme);
        score += occupationMatch;

        // District priority (10 points)
        score += 10;

        return Math.min(100, Math.max(0, score));
    }

    checkOccupationMatch(occupation, scheme) {
        const matches = {
            'student': ['education-loan'],
            'business': ['business-loan'],
            'farmer': ['agriculture-loan'],
            'employee': ['housing-loan', 'business-loan'],
            'unemployed': ['women-sgh']
        };

        return matches[occupation]?.includes(Object.keys(this.schemeDatabase).find(key => 
            this.schemeDatabase[key] === scheme)) ? 20 : 10;
    }

    generateRecommendation(score, scheme) {
        if (score >= 90) return `Highly Recommended - Excellent match for ${scheme.name}`;
        if (score >= 75) return `Recommended - Good eligibility for ${scheme.name}`;
        if (score >= 60) return `Consider - Moderate eligibility for ${scheme.name}`;
        return `Not Recommended - Low eligibility for ${scheme.name}`;
    }

    performEligibilityAnalysis(userData) {
        const primaryScheme = this.schemeDatabase[userData['scheme-type']];
        if (!primaryScheme) return null;

        const score = this.calculateEligibilityScore(userData, primaryScheme);
        const analysis = {
            requestedScheme: primaryScheme.name,
            eligibilityScore: score,
            status: score >= 70 ? 'Eligible' : score >= 50 ? 'Conditionally Eligible' : 'Not Eligible',
            strengths: this.identifyStrengths(userData, primaryScheme),
            weaknesses: this.identifyWeaknesses(userData, primaryScheme),
            improvements: this.suggestImprovements(userData, primaryScheme)
        };

        return analysis;
    }

    identifyStrengths(userData, scheme) {
        const strengths = [];
        const income = parseInt(userData.income);
        const age = parseInt(userData.age);

        if (age >= scheme.minAge && age <= scheme.maxAge) {
            strengths.push('Age criteria met perfectly');
        }
        if (income >= scheme.minIncome && income <= scheme.maxIncome) {
            strengths.push('Income within eligible range');
        }
        if (this.checkOccupationMatch(userData.occupation, scheme) >= 15) {
            strengths.push('Occupation aligns with scheme requirements');
        }

        return strengths;
    }

    identifyWeaknesses(userData, scheme) {
        const weaknesses = [];
        const income = parseInt(userData.income);
        const age = parseInt(userData.age);

        if (age < scheme.minAge || age > scheme.maxAge) {
            weaknesses.push(`Age ${age} is outside eligible range (${scheme.minAge}-${scheme.maxAge})`);
        }
        if (income < scheme.minIncome) {
            weaknesses.push(`Income ₹${income} is below minimum requirement ₹${scheme.minIncome}`);
        }
        if (income > scheme.maxIncome) {
            weaknesses.push(`Income ₹${income} exceeds maximum limit ₹${scheme.maxIncome}`);
        }

        return weaknesses;
    }

    suggestImprovements(userData, scheme) {
        const improvements = [];
        const income = parseInt(userData.income);

        if (income < scheme.minIncome) {
            improvements.push('Consider increasing income through additional sources');
            improvements.push('Explore skill development programs');
        }
        if (income > scheme.maxIncome) {
            improvements.push('Consider higher loan amount schemes');
            improvements.push('Look into commercial loan options');
        }

        return improvements;
    }

    generateApplicationProcess(userData) {
        const scheme = this.schemeDatabase[userData['scheme-type']];
        if (!scheme) return null;

        return {
            schemeName: scheme.name,
            steps: scheme.process.map((step, index) => ({
                stepNumber: index + 1,
                stepName: step,
                description: this.getStepDescription(step),
                estimatedTime: this.getStepDuration(step),
                requirements: this.getStepRequirements(step)
            })),
            totalDuration: '15-30 working days',
            contactInfo: {
                helpline: '1800-425-1425',
                email: 'support@tnloanscheme.gov.in',
                website: 'https://www.tnloanscheme.gov.in'
            }
        };
    }

    getStepDescription(step) {
        const descriptions = {
            'Online Application': 'Submit application form with basic details online',
            'Document Verification': 'Upload and verify all required documents',
            'Income Assessment': 'Financial evaluation and income verification',
            'Approval & Disbursement': 'Final approval and loan amount transfer',
            'Business Plan Submission': 'Submit detailed business plan and projections',
            'Financial Assessment': 'Comprehensive financial background check',
            'Collateral Verification': 'Verification of collateral and security',
            'Loan Approval': 'Final loan approval and agreement signing',
            'Property Verification': 'Legal and technical verification of property',
            'Legal Clearance': 'Legal documentation and clearance process',
            'Loan Sanctioning': 'Loan sanction and disbursement process',
            'Land Verification': 'Verification of agricultural land ownership',
            'Crop Assessment': 'Assessment of crop type and farming plan',
            'Subsidy Calculation': 'Calculation of applicable subsidies',
            'Fund Release': 'Release of loan amount and subsidies',
            'SHG Verification': 'Verification of Self Help Group membership',
            'Group Assessment': 'Assessment of group activities and performance',
            'Training Completion': 'Completion of mandatory training programs'
        };
        return descriptions[step] || 'Process step completion';
    }

    getStepDuration(step) {
        const durations = {
            'Online Application': '1-2 days',
            'Document Verification': '3-5 days',
            'Income Assessment': '5-7 days',
            'Approval & Disbursement': '7-10 days',
            'Business Plan Submission': '2-3 days',
            'Financial Assessment': '7-10 days',
            'Collateral Verification': '5-7 days',
            'Property Verification': '10-15 days',
            'Legal Clearance': '7-10 days',
            'Land Verification': '5-7 days',
            'Crop Assessment': '3-5 days',
            'SHG Verification': '3-5 days',
            'Group Assessment': '5-7 days',
            'Training Completion': '10-15 days'
        };
        return durations[step] || '3-5 days';
    }

    getStepRequirements(step) {
        const requirements = {
            'Online Application': ['Valid email ID', 'Mobile number', 'Aadhaar card'],
            'Document Verification': ['Original documents', 'Photocopies', 'Passport size photos'],
            'Income Assessment': ['Income certificate', 'Bank statements', 'Tax returns'],
            'Business Plan Submission': ['Detailed business plan', 'Market analysis', 'Financial projections'],
            'Property Verification': ['Property documents', 'Survey settlement', 'Tax receipts'],
            'Land Verification': ['Land ownership documents', 'Survey number', 'Village revenue records']
        };
        return requirements[step] || ['Required documents', 'Valid identification'];
    }

    createDocumentChecklist(userData) {
        const scheme = this.schemeDatabase[userData['scheme-type']];
        if (!scheme) return null;

        return {
            mandatory: scheme.documents,
            optional: ['Passport size photos', 'Address proof', 'Phone bill'],
            tips: [
                'Ensure all documents are self-attested',
                'Keep original documents for verification',
                'Submit clear photocopies',
                'Update any expired documents before application'
            ]
        };
    }

    calculateFinancialProjection(userData) {
        const loanAmount = parseInt(userData['loan-amount']);
        const scheme = this.schemeDatabase[userData['scheme-type']];
        if (!scheme) return null;

        const monthlyInterest = (scheme.interestRate / 100) / 12;
        const tenure = 5; // years
        const months = tenure * 12;
        
        const emi = (loanAmount * monthlyInterest * Math.pow(1 + monthlyInterest, months)) / 
                    (Math.pow(1 + monthlyInterest, months) - 1);

        return {
            loanAmount,
            interestRate: scheme.interestRate,
            tenure: `${tenure} years`,
            monthlyEMI: Math.round(emi),
            totalInterest: Math.round((emi * months) - loanAmount),
            totalPayable: Math.round(emi * months),
            affordabilityRatio: ((emi / (parseInt(userData.income) / 12)) * 100).toFixed(1)
        };
    }

    assessRisk(userData) {
        const income = parseInt(userData.income);
        const loanAmount = parseInt(userData['loan-amount']);
        const loanToIncomeRatio = (loanAmount / income) * 100;

        let riskLevel = 'Low';
        let riskScore = 20;

        if (loanToIncomeRatio > 500) {
            riskLevel = 'High';
            riskScore = 80;
        } else if (loanToIncomeRatio > 300) {
            riskLevel = 'Medium';
            riskScore = 50;
        }

        return {
            riskLevel,
            riskScore,
            loanToIncomeRatio: loanToIncomeRatio.toFixed(1),
            factors: this.identifyRiskFactors(userData),
            mitigation: this.suggestRiskMitigation(riskLevel)
        };
    }

    identifyRiskFactors(userData) {
        const factors = [];
        const income = parseInt(userData.income);
        const loanAmount = parseInt(userData['loan-amount']);

        if (loanAmount > income * 3) {
            factors.push('High loan-to-income ratio');
        }
        if (userData.occupation === 'unemployed') {
            factors.push('Unemployment risk');
        }
        if (parseInt(userData.age) > 55) {
            factors.push('Age-related repayment risk');
        }

        return factors;
    }

    suggestRiskMitigation(riskLevel) {
        const mitigation = {
            'Low': ['Maintain regular income', 'Build emergency fund'],
            'Medium': ['Consider co-applicant', 'Reduce loan amount', 'Increase down payment'],
            'High': ['Provide additional collateral', 'Get guarantor', 'Significantly reduce loan amount']
        };
        return mitigation[riskLevel] || [];
    }

    suggestAlternatives(userData) {
        const alternatives = [];
        const income = parseInt(userData.income);
        
        // Suggest based on income and profile
        if (income < 200000) {
            alternatives.push({
                type: 'Microfinance',
                description: 'Small loan amounts with flexible repayment',
                provider: 'Local MFIs and SHGs'
            });
        }
        
        if (userData.occupation === 'student') {
            alternatives.push({
                type: 'Education Grants',
                description: 'Non-repayable educational assistance',
                provider: 'Government scholarship programs'
            });
        }

        alternatives.push({
            type: 'Bank Loans',
            description: 'Commercial bank loans with competitive rates',
            provider: 'Nationalized and private banks'
        });

        return alternatives;
    }

    calculateRiskProfile(userData) {
        const income = parseInt(userData.income);
        const age = parseInt(userData.age);
        
        let score = 50; // Base score
        
        if (income > 500000) score += 20;
        else if (income < 100000) score -= 20;
        
        if (age >= 25 && age <= 45) score += 15;
        else if (age > 60) score -= 15;
        
        if (userData.occupation === 'employee') score += 10;
        else if (userData.occupation === 'unemployed') score -= 20;

        return Math.max(0, Math.min(100, score));
    }

    formatReport(report) {
        return {
            ...report,
            summary: this.generateExecutiveSummary(report),
            recommendations: this.generateFinalRecommendations(report)
        };
    }

    generateExecutiveSummary(report) {
        const topScheme = report.recommendedSchemes[0];
        const riskLevel = report.riskAssessment.riskLevel;
        
        return `Based on comprehensive analysis, ${topScheme ? topScheme.schemeName : 'alternative financing options'} 
                appears most suitable for your profile. Your application shows ${riskLevel.toLowerCase()} risk with 
                ${report.eligibilityAnalysis?.eligibilityScore || 'moderate'} eligibility score. 
                ${report.recommendedSchemes.length} schemes match your criteria.`;
    }

    generateFinalRecommendations(report) {
        const recommendations = [];
        
        if (report.recommendedSchemes.length > 0) {
            recommendations.push(`Apply for ${report.recommendedSchemes[0].schemeName} as primary option`);
        }
        
        if (report.riskAssessment.riskLevel === 'High') {
            recommendations.push('Consider reducing loan amount or adding co-applicant');
        }
        
        if (report.eligibilityAnalysis?.improvements?.length > 0) {
            recommendations.push('Focus on improving: ' + report.eligibilityAnalysis.improvements[0]);
        }
        
        recommendations.push('Prepare all required documents before application');
        recommendations.push('Consult with bank officials for personalized guidance');
        
        return recommendations;
    }
}

// Export for use
window.GenAIReportGenerator = GenAIReportGenerator;