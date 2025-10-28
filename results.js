// Enhanced Results page with GenAI Report Generation
document.addEventListener('DOMContentLoaded', function() {
    const eligibilityData = JSON.parse(localStorage.getItem('eligibilityData'));
    
    if (!eligibilityData) {
        alert('No eligibility data found. Please fill the form first.');
        window.location.href = 'eligibility.html';
        return;
    }

    // Generate AI analysis
    const aiReport = generateAIAnalysis(eligibilityData);
    displayResults(eligibilityData, aiReport);
    
    // Add download functionality
    const downloadBtn = document.getElementById('download-report');
    if (downloadBtn) {
        downloadBtn.addEventListener('click', () => downloadReport(eligibilityData, aiReport));
    }
});

function generateAIAnalysis(data) {
    const age = parseInt(data.age);
    const income = parseInt(data.income);
    const amount = parseInt(data['loan-amount']);
    const scheme = data['scheme-type'];
    
    // AI Eligibility Analysis
    const eligibility = analyzeEligibility(data);
    
    // AI Risk Assessment
    const riskAssessment = analyzeRisk(data);
    
    // AI Alternative Recommendations
    const alternatives = getAIAlternatives(data);
    
    return {
        eligibility,
        risk: riskAssessment,
        alternatives,
        scheme: getSchemeInfo(scheme)
    };
}

function analyzeEligibility(data) {
    const age = parseInt(data.age);
    const income = parseInt(data.income);
    const amount = parseInt(data['loan-amount']);
    const scheme = data['scheme-type'];
    
    let eligible = false;
    let score = 0;
    let reasons = [];
    
    // Scheme-specific eligibility logic
    switch(scheme) {
        case 'education-loan':
            if (age >= 18 && age <= 35) score += 30;
            else reasons.push('Age must be 18-35 years');
            
            if (income <= 800000) score += 25;
            else reasons.push('Income must be below Rs.8,00,000');
            
            if (amount <= 1000000) score += 25;
            else reasons.push('Loan amount exceeds Rs.10,00,000 limit');
            
            if (data.occupation === 'student') score += 20;
            else reasons.push('Primarily for students');
            
            eligible = score >= 75;
            break;
            
        case 'business-loan':
            if (age >= 21 && age <= 65) score += 30;
            else reasons.push('Age must be 21-65 years');
            
            if (income >= 200000) score += 30;
            else reasons.push('Minimum income Rs.2,00,000 required');
            
            if (amount <= 5000000) score += 25;
            else reasons.push('Loan amount exceeds Rs.50,00,000 limit');
            
            if (data.occupation === 'business' || data.occupation === 'unemployed') score += 15;
            
            eligible = score >= 75;
            break;
            
        case 'housing-loan':
            if (age >= 21 && age <= 60) score += 30;
            else reasons.push('Age must be 21-60 years');
            
            if (income >= 300000) score += 30;
            else reasons.push('Minimum income Rs.3,00,000 required');
            
            if (amount <= 2500000) score += 25;
            else reasons.push('Loan amount exceeds Rs.25,00,000 limit');
            
            if (data.occupation === 'employee' || data.occupation === 'business') score += 15;
            
            eligible = score >= 75;
            break;
            
        case 'agriculture-loan':
            if (data.occupation === 'farmer') score += 40;
            else reasons.push('Only for farmers');
            
            if (income <= 500000) score += 30;
            else reasons.push('Income must be below Rs.5,00,000');
            
            if (amount <= 1500000) score += 30;
            else reasons.push('Loan amount exceeds Rs.15,00,000 limit');
            
            eligible = score >= 75;
            break;
            
        case 'women-sgh':
            if (data.gender === 'female') score += 40;
            else reasons.push('Only for women');
            
            if (income <= 300000) score += 30;
            else reasons.push('Income must be below Rs.3,00,000');
            
            if (amount <= 500000) score += 30;
            else reasons.push('Loan amount exceeds Rs.5,00,000 limit');
            
            eligible = score >= 75;
            break;
    }
    
    return { eligible, score, reasons };
}

function analyzeRisk(data) {
    const income = parseInt(data.income);
    const amount = parseInt(data['loan-amount']);
    const age = parseInt(data.age);
    
    let riskScore = 0;
    let level = 'low';
    let recommendation = '';
    
    // Income-to-loan ratio analysis
    const ratio = amount / income;
    if (ratio > 10) {
        riskScore += 60;
        level = 'high';
        recommendation = 'Loan amount too high compared to income';
    } else if (ratio > 5) {
        riskScore += 30;
        level = 'medium';
        recommendation = 'Moderate risk - additional verification needed';
    } else {
        level = 'low';
        recommendation = 'Low risk application';
    }
    
    // Age-occupation mismatch
    if ((data.occupation === 'student' && age > 30) || 
        (data.occupation === 'retired' && age < 55)) {
        riskScore += 20;
        if (level === 'low') level = 'medium';
    }
    
    return { level, score: riskScore, recommendation };
}

function getAIAlternatives(data) {
    const alternatives = [];
    const income = parseInt(data.income);
    const age = parseInt(data.age);
    
    // AI-based alternative suggestions
    if (data.occupation === 'student') {
        alternatives.push({
            name: 'Free Laptop Scheme',
            description: 'Free laptops for students - no loan required'
        });
    }
    
    if (data.gender === 'female') {
        alternatives.push({
            name: 'Women Empowerment Scheme',
            description: 'Special financial assistance for women'
        });
    }
    
    if (data.occupation === 'farmer') {
        alternatives.push({
            name: 'Agriculture Subsidy Scheme',
            description: 'Government subsidies for farming equipment'
        });
    }
    
    if (income <= 200000) {
        alternatives.push({
            name: 'Low Income Support Scheme',
            description: 'Financial assistance for low-income families'
        });
    }
    
    if (age >= 60) {
        alternatives.push({
            name: 'Senior Citizen Pension',
            description: 'Monthly pension for senior citizens'
        });
    }
    
    return alternatives.slice(0, 3); // Return top 3 alternatives
}

function getSchemeInfo(schemeType) {
    const schemes = {
        'education-loan': { name: 'Kalvi Thittam Education Loan' },
        'business-loan': { name: 'Mudhalvar Kalaignar Business Loan' },
        'housing-loan': { name: 'Periyar Ninaivu Housing Scheme' },
        'agriculture-loan': { name: 'Uzhavar Sandhai Agriculture Loan' },
        'women-sgh': { name: 'Mahalir Thittam Women SHG' }
    };
    
    return schemes[schemeType] || { name: 'Unknown Scheme' };
}

function displayResults(data, aiReport) {
    const eligibilityStatus = document.getElementById('eligibility-status');
    const fraudStatus = document.getElementById('fraud-status');
    const alternativesList = document.getElementById('alternatives-list');
    
    // Display AI eligibility analysis
    eligibilityStatus.innerHTML = `
        <h3>AI Analysis: ${aiReport.eligibility.eligible ? 'ELIGIBLE' : 'NOT ELIGIBLE'}</h3>
        <p><strong>Scheme:</strong> ${aiReport.scheme.name}</p>
        <p><strong>Requested Amount:</strong> Rs.${parseInt(data['loan-amount']).toLocaleString()}</p>
        <p><strong>AI Score:</strong> ${aiReport.eligibility.score}/100</p>
        ${aiReport.eligibility.reasons.length > 0 ? `
            <div style="margin-top: 0.5rem; padding: 0.5rem; background: #fff3cd; border-radius: 4px;">
                <strong>Requirements:</strong>
                <ul>${aiReport.eligibility.reasons.map(reason => `<li>${reason}</li>`).join('')}</ul>
            </div>
        ` : ''}
    `;
    
    // Display AI risk assessment
    fraudStatus.innerHTML = `
        <p><strong>AI Risk Level:</strong> ${aiReport.risk.level.toUpperCase()}</p>
        <p><strong>Assessment:</strong> ${aiReport.risk.recommendation}</p>
        <p><strong>Risk Score:</strong> ${aiReport.risk.score}/100</p>
    `;
    
    // Display AI-recommended alternatives
    if (aiReport.alternatives.length > 0) {
        alternativesList.innerHTML = `
            <h4>AI Recommended Alternatives:</h4>
            <div class="alternatives-grid">
                ${aiReport.alternatives.map(alt => `
                    <div class="alternative-card">
                        <h4>${alt.name}</h4>
                        <p>${alt.description}</p>
                    </div>
                `).join('')}
            </div>
        `;
    } else {
        alternativesList.innerHTML = '<p>No alternative schemes recommended by AI.</p>';
    }
}

function downloadReport(data, aiReport) {
    const reportContent = `
<!DOCTYPE html>
<html>
<head>
    <title>SmartLend AI - Eligibility Report</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .header { text-align: center; border-bottom: 2px solid #0066cc; padding: 10px; }
        .section { margin: 20px 0; padding: 15px; border: 1px solid #ddd; }
        .eligible { background: #d4edda; }
        .not-eligible { background: #f8d7da; }
        .risk-low { background: #d1ecf1; }
        .risk-medium { background: #fff3cd; }
        .risk-high { background: #f8d7da; }
    </style>
</head>
<body>
    <div class="header">
        <h1>SmartLend AI - Eligibility Report</h1>
        <p>Generated on: ${new Date().toLocaleString()}</p>
    </div>
    
    <div class="section">
        <h3>Applicant Information</h3>
        <p><strong>Age:</strong> ${data.age} years</p>
        <p><strong>Gender:</strong> ${data.gender}</p>
        <p><strong>Occupation:</strong> ${data.occupation}</p>
        <p><strong>District:</strong> ${data.district}</p>
        <p><strong>Annual Income:</strong> Rs.${parseInt(data.income).toLocaleString()}</p>
    </div>
    
    <div class="section ${aiReport.eligibility.eligible ? 'eligible' : 'not-eligible'}">
        <h3>AI Eligibility Analysis</h3>
        <p><strong>Status:</strong> ${aiReport.eligibility.eligible ? 'ELIGIBLE' : 'NOT ELIGIBLE'}</p>
        <p><strong>Scheme:</strong> ${aiReport.scheme.name}</p>
        <p><strong>Requested Amount:</strong> Rs.${parseInt(data['loan-amount']).toLocaleString()}</p>
        <p><strong>AI Score:</strong> ${aiReport.eligibility.score}/100</p>
        ${aiReport.eligibility.reasons.length > 0 ? `
            <div>
                <strong>Requirements:</strong>
                <ul>${aiReport.eligibility.reasons.map(reason => `<li>${reason}</li>`).join('')}</ul>
            </div>
        ` : ''}
    </div>
    
    <div class="section risk-${aiReport.risk.level}">
        <h3>AI Risk Assessment</h3>
        <p><strong>Risk Level:</strong> ${aiReport.risk.level.toUpperCase()}</p>
        <p><strong>Assessment:</strong> ${aiReport.risk.recommendation}</p>
        <p><strong>Risk Score:</strong> ${aiReport.risk.score}/100</p>
    </div>
    
    ${aiReport.alternatives.length > 0 ? `
        <div class="section">
            <h3>AI Recommended Alternatives</h3>
            ${aiReport.alternatives.map(alt => `
                <div style="margin: 10px 0; padding: 10px; border: 1px solid #ccc;">
                    <h4>${alt.name}</h4>
                    <p>${alt.description}</p>
                </div>
            `).join('')}
        </div>
    ` : ''}
    
    <div class="section">
        <h3>Report Information</h3>
        <p><strong>Generated by:</strong> SmartLend AI System</p>
        <p><strong>Report ID:</strong> ${Math.random().toString(36).substr(2, 9).toUpperCase()}</p>
        <p><strong>Validity:</strong> 30 days from generation</p>
    </div>
</body>
</html>`;
    
    const blob = new Blob([reportContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SmartLend_AI_Report_${new Date().getTime()}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function checkEligibility(data) {
    const income = parseInt(data.income);
    const age = parseInt(data.age);
    const loanAmount = parseInt(data['loan-amount']);
    
    // Simple eligibility rules
    switch(data['scheme-type']) {
        case 'education-loan':
            return age >= 18 && age <= 35 && income <= 800000;
        case 'business-loan':
            return age >= 21 && age <= 65 && income >= 200000;
        case 'housing-loan':
            return age >= 21 && age <= 60 && income >= 300000;
        case 'agriculture-loan':
            return data.occupation === 'farmer' && income <= 500000;
        case 'welfare-scheme':
            return income <= 200000;
        default:
            return false;
    }
}

function checkFraudRisk(data) {
    const income = parseInt(data.income);
    const loanAmount = parseInt(data['loan-amount']);
    
    // Simple fraud detection logic
    if (loanAmount > income * 10) {
        return {
            level: 'high',
            message: 'Loan amount significantly exceeds annual income. Manual verification required.'
        };
    } else if (loanAmount > income * 5) {
        return {
            level: 'medium',
            message: 'Loan amount is high relative to income. Additional documentation may be required.'
        };
    } else {
        return {
            level: 'low',
            message: 'No suspicious patterns detected. Application appears legitimate.'
        };
    }
}

function getEligibilityReason(data, isEligible) {
    if (isEligible) {
        return 'All eligibility criteria met based on provided information.';
    } else {
        const income = parseInt(data.income);
        const age = parseInt(data.age);
        
        switch(data['scheme-type']) {
            case 'education-loan':
                if (age > 35) return 'Age exceeds maximum limit for education loans.';
                if (income > 800000) return 'Income exceeds maximum limit for education loans.';
                break;
            case 'business-loan':
                if (age < 21) return 'Minimum age requirement not met.';
                if (income < 200000) return 'Minimum income requirement not met.';
                break;
            case 'agriculture-loan':
                if (data.occupation !== 'farmer') return 'Agriculture loans are only for farmers.';
                break;
        }
        return 'One or more eligibility criteria not met.';
    }
}

function getAlternatives(data, isEligible) {
    if (isEligible) return [];
    
    const alternatives = [];
    const income = parseInt(data.income);
    
    if (income <= 200000) {
        alternatives.push({
            name: 'Welfare Scheme',
            description: 'Government welfare schemes for low-income families'
        });
    }
    
    if (data.occupation === 'student') {
        alternatives.push({
            name: 'Student Scholarship',
            description: 'Educational scholarships and grants for students'
        });
    }
    
    if (data.gender === 'female') {
        alternatives.push({
            name: 'Women Empowerment Scheme',
            description: 'Special schemes for women entrepreneurs and professionals'
        });
    }
    
    return alternatives;
}

function displayComprehensiveResults(data, report) {
    const eligibilityStatus = document.getElementById('eligibility-status');
    const fraudStatus = document.getElementById('fraud-status');
    const alternativesList = document.getElementById('alternatives-list');
    
    // Display comprehensive eligibility analysis
    eligibilityStatus.innerHTML = `
        <div class="genai-report">
            <h3>AI-Generated Eligibility Report</h3>
            
            <div class="applicant-profile" style="background: #f0f8ff; padding: 1rem; margin: 1rem 0; border-radius: 8px;">
                <h4>Applicant Profile Analysis</h4>
                <p><strong>Income Category:</strong> ${report.applicantProfile.incomeCategory}</p>
                <p><strong>Age Category:</strong> ${report.applicantProfile.ageCategory}</p>
                <p><strong>Risk Profile Score:</strong> ${report.applicantProfile.riskProfile}/100</p>
            </div>
            
            ${report.eligibilityAnalysis ? `
                <div class="eligibility-analysis" style="background: ${report.eligibilityAnalysis.status === 'Eligible' ? '#d4edda' : '#f8d7da'}; padding: 1rem; margin: 1rem 0; border-radius: 8px;">
                    <h4>Eligibility Analysis: ${report.eligibilityAnalysis.status}</h4>
                    <p><strong>Requested Scheme:</strong> ${report.eligibilityAnalysis.requestedScheme}</p>
                    <p><strong>Eligibility Score:</strong> ${report.eligibilityAnalysis.eligibilityScore}/100</p>
                    
                    ${report.eligibilityAnalysis.strengths.length > 0 ? `
                        <div class="strengths">
                            <h5>Strengths:</h5>
                            <ul>${report.eligibilityAnalysis.strengths.map(s => `<li>${s}</li>`).join('')}</ul>
                        </div>
                    ` : ''}
                    
                    ${report.eligibilityAnalysis.weaknesses.length > 0 ? `
                        <div class="weaknesses">
                            <h5>Areas of Concern:</h5>
                            <ul>${report.eligibilityAnalysis.weaknesses.map(w => `<li>${w}</li>`).join('')}</ul>
                        </div>
                    ` : ''}
                </div>
            ` : ''}
            
            <div class="recommended-schemes" style="background: #e8f5e8; padding: 1rem; margin: 1rem 0; border-radius: 8px;">
                <h4>Top Recommended Schemes</h4>
                ${report.recommendedSchemes.slice(0, 3).map(scheme => `
                    <div class="scheme-recommendation" style="border: 1px solid #ddd; padding: 0.8rem; margin: 0.5rem 0; border-radius: 4px; background: white;">
                        <h5>${scheme.schemeName}</h5>
                        <p><strong>Eligibility Score:</strong> ${scheme.eligibilityScore}/100</p>
                        <p><strong>Max Amount:</strong> Rs.${scheme.maxLoanAmount.toLocaleString()}</p>
                        <p><strong>Interest Rate:</strong> ${scheme.interestRate}% per annum</p>
                        <p><em>${scheme.recommendation}</em></p>
                    </div>
                `).join('')}
            </div>
            
            ${report.financialProjection ? `
                <div class="financial-projection" style="background: #fff3cd; padding: 1rem; margin: 1rem 0; border-radius: 8px;">
                    <h4>Financial Projection</h4>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                        <div>
                            <p><strong>Loan Amount:</strong> Rs.${report.financialProjection.loanAmount.toLocaleString()}</p>
                            <p><strong>Interest Rate:</strong> ${report.financialProjection.interestRate}%</p>
                            <p><strong>Tenure:</strong> ${report.financialProjection.tenure}</p>
                        </div>
                        <div>
                            <p><strong>Monthly EMI:</strong> Rs.${report.financialProjection.monthlyEMI.toLocaleString()}</p>
                            <p><strong>Total Interest:</strong> Rs.${report.financialProjection.totalInterest.toLocaleString()}</p>
                            <p><strong>Affordability Ratio:</strong> ${report.financialProjection.affordabilityRatio}%</p>
                        </div>
                    </div>
                </div>
            ` : ''}
        </div>
    `;
    
    // Display risk assessment
    fraudStatus.innerHTML = `
        <div class="risk-assessment" style="background: ${report.riskAssessment.riskLevel === 'High' ? '#f8d7da' : report.riskAssessment.riskLevel === 'Medium' ? '#fff3cd' : '#d1ecf1'}; padding: 1rem; border-radius: 8px;">
            <h4>Risk Assessment: ${report.riskAssessment.riskLevel} Risk</h4>
            <p><strong>Risk Score:</strong> ${report.riskAssessment.riskScore}/100</p>
            <p><strong>Loan-to-Income Ratio:</strong> ${report.riskAssessment.loanToIncomeRatio}%</p>
            
            ${report.riskAssessment.factors.length > 0 ? `
                <div class="risk-factors">
                    <h5>Risk Factors:</h5>
                    <ul>${report.riskAssessment.factors.map(f => `<li>${f}</li>`).join('')}</ul>
                </div>
            ` : ''}
            
            ${report.riskAssessment.mitigation.length > 0 ? `
                <div class="risk-mitigation">
                    <h5>Risk Mitigation Suggestions:</h5>
                    <ul>${report.riskAssessment.mitigation.map(m => `<li>${m}</li>`).join('')}</ul>
                </div>
            ` : ''}
        </div>
    `;
    
    // Display application process and alternatives
    alternativesList.innerHTML = `
        ${report.applicationProcess ? `
            <div class="application-process" style="background: #f0f8ff; padding: 1rem; margin: 1rem 0; border-radius: 8px;">
                <h4>Application Process for ${report.applicationProcess.schemeName}</h4>
                <div class="process-steps">
                    ${report.applicationProcess.steps.map(step => `
                        <div class="step" style="border: 1px solid #ddd; padding: 0.8rem; margin: 0.5rem 0; border-radius: 4px; background: white;">
                            <h5>Step ${step.stepNumber}: ${step.stepName}</h5>
                            <p>${step.description}</p>
                            <p><strong>Duration:</strong> ${step.estimatedTime}</p>
                            <p><strong>Requirements:</strong> ${step.requirements.join(', ')}</p>
                        </div>
                    `).join('')}
                </div>
                <p><strong>Total Processing Time:</strong> ${report.applicationProcess.totalDuration}</p>
                <p><strong>Helpline:</strong> ${report.applicationProcess.contactInfo.helpline}</p>
            </div>
        ` : ''}
        
        ${report.documentChecklist ? `
            <div class="document-checklist" style="background: #e8f5e8; padding: 1rem; margin: 1rem 0; border-radius: 8px;">
                <h4>Document Checklist</h4>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                    <div>
                        <h5>Mandatory Documents:</h5>
                        <ul>${report.documentChecklist.mandatory.map(doc => `<li>${doc}</li>`).join('')}</ul>
                    </div>
                    <div>
                        <h5>Optional Documents:</h5>
                        <ul>${report.documentChecklist.optional.map(doc => `<li>${doc}</li>`).join('')}</ul>
                    </div>
                </div>
                <div class="tips">
                    <h5>Tips:</h5>
                    <ul>${report.documentChecklist.tips.map(tip => `<li>${tip}</li>`).join('')}</ul>
                </div>
            </div>
        ` : ''}
        
        ${report.alternativeOptions.length > 0 ? `
            <div class="alternatives" style="background: #fff3cd; padding: 1rem; margin: 1rem 0; border-radius: 8px;">
                <h4>Alternative Financing Options</h4>
                ${report.alternativeOptions.map(alt => `
                    <div class="alternative" style="border: 1px solid #ddd; padding: 0.8rem; margin: 0.5rem 0; border-radius: 4px; background: white;">
                        <h5>${alt.type}</h5>
                        <p>${alt.description}</p>
                        <p><strong>Provider:</strong> ${alt.provider}</p>
                    </div>
                `).join('')}
            </div>
        ` : ''}
        
        <div class="final-recommendations" style="background: #d4edda; padding: 1rem; margin: 1rem 0; border-radius: 8px;">
            <h4>Final Recommendations</h4>
            <ul>${report.recommendations.map(rec => `<li>${rec}</li>`).join('')}</ul>
        </div>
    `;
}

function downloadGenAIReport(report, userData) {
    // Create PDF content using HTML
    const pdfContent = `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <title>LoanScam GenAI Report</title>
        <style>
            body { font-family: Arial, sans-serif; margin: 20px; color: #333; }
            .header { text-align: center; border-bottom: 2px solid #007bff; padding-bottom: 10px; margin-bottom: 20px; }
            .section { margin-bottom: 20px; padding: 15px; border: 1px solid #ddd; border-radius: 5px; }
            .title { color: #007bff; font-weight: bold; margin-bottom: 10px; }
            .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; }
            .highlight { background: #f8f9fa; padding: 10px; border-radius: 3px; }
            ul { margin: 10px 0; padding-left: 20px; }
            .risk-high { background: #f8d7da; }
            .risk-medium { background: #fff3cd; }
            .risk-low { background: #d1ecf1; }
        </style>
    </head>
    <body>
        <div class="header">
            <h1>🤖 LOANSCAM GENAI COMPREHENSIVE REPORT</h1>
            <p>Generated on: ${new Date().toLocaleString()}</p>
        </div>
        
        <div class="section">
            <div class="title">APPLICANT PROFILE</div>
            <div class="grid">
                <div>
                    <p><strong>Age:</strong> ${userData.age} years (${report.applicantProfile.ageCategory})</p>
                    <p><strong>Occupation:</strong> ${userData.occupation}</p>
                    <p><strong>District:</strong> ${userData.district}</p>
                </div>
                <div>
                    <p><strong>Income:</strong> ₹${parseInt(userData.income).toLocaleString()} (${report.applicantProfile.incomeCategory})</p>
                    <p><strong>Risk Profile:</strong> ${report.applicantProfile.riskProfile}/100</p>
                </div>
            </div>
        </div>
        
        ${report.eligibilityAnalysis ? `
        <div class="section">
            <div class="title">ELIGIBILITY ANALYSIS</div>
            <p><strong>Requested Scheme:</strong> ${report.eligibilityAnalysis.requestedScheme}</p>
            <p><strong>Status:</strong> ${report.eligibilityAnalysis.status}</p>
            <p><strong>Eligibility Score:</strong> ${report.eligibilityAnalysis.eligibilityScore}/100</p>
            
            ${report.eligibilityAnalysis.strengths.length > 0 ? `
            <div class="highlight">
                <strong>Strengths:</strong>
                <ul>${report.eligibilityAnalysis.strengths.map(s => `<li>${s}</li>`).join('')}</ul>
            </div>` : ''}
            
            ${report.eligibilityAnalysis.weaknesses.length > 0 ? `
            <div class="highlight">
                <strong>Areas of Concern:</strong>
                <ul>${report.eligibilityAnalysis.weaknesses.map(w => `<li>${w}</li>`).join('')}</ul>
            </div>` : ''}
        </div>` : ''}
        
        <div class="section">
            <div class="title">RECOMMENDED SCHEMES</div>
            ${report.recommendedSchemes.slice(0, 3).map((scheme, index) => `
            <div class="highlight" style="margin-bottom: 10px;">
                <h4>${index + 1}. ${scheme.schemeName}</h4>
                <div class="grid">
                    <div>
                        <p><strong>Eligibility Score:</strong> ${scheme.eligibilityScore}/100</p>
                        <p><strong>Max Amount:</strong> ₹${scheme.maxLoanAmount.toLocaleString()}</p>
                    </div>
                    <div>
                        <p><strong>Interest Rate:</strong> ${scheme.interestRate}%</p>
                        <p><em>${scheme.recommendation}</em></p>
                    </div>
                </div>
            </div>`).join('')}
        </div>
        
        ${report.financialProjection ? `
        <div class="section">
            <div class="title">FINANCIAL PROJECTION</div>
            <div class="grid">
                <div>
                    <p><strong>Loan Amount:</strong> ₹${report.financialProjection.loanAmount.toLocaleString()}</p>
                    <p><strong>Interest Rate:</strong> ${report.financialProjection.interestRate}%</p>
                    <p><strong>Tenure:</strong> ${report.financialProjection.tenure}</p>
                </div>
                <div>
                    <p><strong>Monthly EMI:</strong> ₹${report.financialProjection.monthlyEMI.toLocaleString()}</p>
                    <p><strong>Total Interest:</strong> ₹${report.financialProjection.totalInterest.toLocaleString()}</p>
                    <p><strong>Affordability Ratio:</strong> ${report.financialProjection.affordabilityRatio}%</p>
                </div>
            </div>
        </div>` : ''}
        
        <div class="section risk-${report.riskAssessment.riskLevel.toLowerCase()}">
            <div class="title">RISK ASSESSMENT</div>
            <p><strong>Risk Level:</strong> ${report.riskAssessment.riskLevel}</p>
            <p><strong>Risk Score:</strong> ${report.riskAssessment.riskScore}/100</p>
            <p><strong>Loan-to-Income Ratio:</strong> ${report.riskAssessment.loanToIncomeRatio}%</p>
            
            ${report.riskAssessment.factors.length > 0 ? `
            <div class="highlight">
                <strong>Risk Factors:</strong>
                <ul>${report.riskAssessment.factors.map(f => `<li>${f}</li>`).join('')}</ul>
            </div>` : ''}
        </div>
        
        <div class="section">
            <div class="title">FINAL RECOMMENDATIONS</div>
            <ul>${report.recommendations.map(rec => `<li>${rec}</li>`).join('')}</ul>
        </div>
        
        <div class="section">
            <div class="title">REPORT METADATA</div>
            <p><strong>Generated by:</strong> LoanScam GenAI Engine v3.0</p>
            <p><strong>Report ID:</strong> ${Math.random().toString(36).substr(2, 12).toUpperCase()}</p>
            <p><strong>Validity:</strong> 30 days from generation</p>
        </div>
    </body>
    </html>`;
    
    // Convert HTML to PDF and download
    const printWindow = window.open('', '_blank');
    printWindow.document.write(pdfContent);
    printWindow.document.close();
    printWindow.focus();
    
    setTimeout(() => {
        printWindow.print();
        printWindow.close();
    }, 500);
}

function requestAdditionalInfo() {
    alert('Please visit the nearest government office with the required documents for manual verification.');
}

function downloadEnhancedReport(aiReport) {
    const eligibilityData = JSON.parse(localStorage.getItem('eligibilityData'));
    
    // Create PDF content using HTML
    const pdfContent = `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <title>LoanScam AI Report</title>
        <style>
            body { font-family: Arial, sans-serif; margin: 20px; color: #333; }
            .header { text-align: center; border-bottom: 2px solid #007bff; padding-bottom: 10px; margin-bottom: 20px; }
            .section { margin-bottom: 20px; padding: 15px; border: 1px solid #ddd; border-radius: 5px; }
            .title { color: #007bff; font-weight: bold; margin-bottom: 10px; }
            .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; }
            .highlight { background: #f8f9fa; padding: 10px; border-radius: 3px; }
            .status-eligible { background: #d4edda; color: #155724; }
            .status-not-eligible { background: #f8d7da; color: #721c24; }
            .risk-high { background: #f8d7da; }
            .risk-medium { background: #fff3cd; }
            .risk-low { background: #d1ecf1; }
        </style>
    </head>
    <body>
        <div class="header">
            <h1>🤖 LOANSCAM AI-POWERED ELIGIBILITY REPORT</h1>
            <p>Generated on: ${new Date().toLocaleString()}</p>
        </div>
        
        <div class="section">
            <div class="title">APPLICANT INFORMATION</div>
            <div class="grid">
                <div>
                    <p><strong>Age:</strong> ${eligibilityData.age} years</p>
                    <p><strong>Gender:</strong> ${eligibilityData.gender}</p>
                    <p><strong>District:</strong> ${eligibilityData.district}</p>
                </div>
                <div>
                    <p><strong>Occupation:</strong> ${eligibilityData.occupation}</p>
                    <p><strong>Annual Income:</strong> ₹${parseInt(eligibilityData.income).toLocaleString()}</p>
                    <p><strong>Requested Amount:</strong> ₹${parseInt(eligibilityData['loan-amount']).toLocaleString()}</p>
                </div>
            </div>
        </div>
        
        <div class="section">
            <div class="title">SCHEME DETAILS</div>
            <p><strong>Applied Scheme:</strong> ${aiReport.scheme.name}</p>
            <p><strong>Scheme Type:</strong> ${eligibilityData['scheme-type']}</p>
            <p><strong>Loan-to-Income Ratio:</strong> ${(parseInt(eligibilityData['loan-amount']) / parseInt(eligibilityData.income)).toFixed(2)}x</p>
        </div>
        
        <div class="section ${aiReport.eligibility.eligible ? 'status-eligible' : 'status-not-eligible'}">
            <div class="title">AI ANALYSIS RESULTS</div>
            <p><strong>Eligibility Status:</strong> ${aiReport.eligibility.eligible ? 'ELIGIBLE' : 'NOT ELIGIBLE'}</p>
            <p><strong>Eligibility Score:</strong> ${aiReport.eligibility.score}/100</p>
            
            ${aiReport.eligibility.reasons.length > 0 ? `
            <div class="highlight">
                <strong>Requirements Analysis:</strong>
                <ul>${aiReport.eligibility.reasons.map(r => `<li>${r}</li>`).join('')}</ul>
            </div>` : ''}
        </div>
        
        <div class="section risk-${aiReport.fraud.level}">
            <div class="title">FRAUD RISK ASSESSMENT</div>
            <p><strong>Risk Level:</strong> ${aiReport.fraud.level.toUpperCase()}</p>
            <p><strong>Risk Score:</strong> ${aiReport.fraud.score}/100</p>
            <p><strong>Recommendation:</strong> ${aiReport.fraud.recommendation}</p>
            
            ${aiReport.fraud.flags.length > 0 ? `
            <div class="highlight">
                <strong>Risk Factors Identified:</strong>
                <ul>${aiReport.fraud.flags.map(f => `<li>${f}</li>`).join('')}</ul>
            </div>` : ''}
        </div>
        
        ${aiReport.alternatives.length > 0 ? `
        <div class="section">
            <div class="title">ALTERNATIVE SCHEMES</div>
            ${aiReport.alternatives.map(alt => `
            <div class="highlight" style="margin-bottom: 10px;">
                <h4>${alt.name}</h4>
                <p>${alt.description}</p>
            </div>`).join('')}
        </div>` : ''}
        
        <div class="section">
            <div class="title">REPORT METADATA</div>
            <p><strong>Generated by:</strong> LoanScam AI Engine v2.0</p>
            <p><strong>Report ID:</strong> ${Math.random().toString(36).substr(2, 9).toUpperCase()}</p>
            <p><strong>Validity:</strong> 30 days from generation date</p>
            <p><strong>Support:</strong> support@loanscam.gov.in</p>
        </div>
    </body>
    </html>`;
    
    // Convert HTML to PDF and download
    const printWindow = window.open('', '_blank');
    printWindow.document.write(pdfContent);
    printWindow.document.close();
    printWindow.focus();
    
    setTimeout(() => {
        printWindow.print();
        printWindow.close();
    }, 500);
}