// Enhanced Eligibility form with real-time data
document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('eligibility-form');
    const realTimeAPI = new RealTimeAPI();

    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const formData = new FormData(form);
        const eligibilityData = Object.fromEntries(formData);
        
        // Show real-time processing
        showRealTimeLoading();
        
        try {
            // Check eligibility with real-time data
            const realTimeResult = await realTimeAPI.checkRealTimeEligibility(eligibilityData);
            
            // Store enhanced data for results page
            localStorage.setItem('eligibilityData', JSON.stringify(eligibilityData));
            localStorage.setItem('realTimeResult', JSON.stringify(realTimeResult));
            
            // Save application to cloud storage
            if (window.cloudStorage) {
                window.cloudStorage.saveApplication(eligibilityData);
            }
            
            // Redirect to results page
            window.location.href = 'results.html';
            
        } catch (error) {
            console.error('Real-time check failed:', error);
            // Fallback to basic check
            localStorage.setItem('eligibilityData', JSON.stringify(eligibilityData));
            
            // Save to cloud storage even on fallback
            if (window.cloudStorage) {
                window.cloudStorage.saveApplication(eligibilityData);
            }
            window.location.href = 'results.html';
        }
    });

    function showRealTimeLoading() {
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        
        submitBtn.disabled = true;
        
        // Show progressive loading messages
        const loadingMessages = [
            'Connecting to government databases...',
            'Verifying identity with Aadhaar...',
            'Checking income records...',
            'Fetching real-time scheme data...',
            'Analyzing eligibility...'
        ];
        
        let messageIndex = 0;
        const loadingInterval = setInterval(() => {
            if (messageIndex < loadingMessages.length) {
                submitBtn.textContent = loadingMessages[messageIndex];
                messageIndex++;
            }
        }, 1000);
        
        // Reset after timeout (in case of error)
        setTimeout(() => {
            clearInterval(loadingInterval);
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
        }, 10000);
    }

    // Form validation
    const incomeInput = document.getElementById('income');
    const loanAmountInput = document.getElementById('loan-amount');
    
    incomeInput.addEventListener('input', function() {
        if (this.value < 0) {
            this.value = 0;
        }
    });
    
    loanAmountInput.addEventListener('input', function() {
        if (this.value < 1000) {
            this.setCustomValidity('Minimum loan amount is ₹1,000');
        } else {
            this.setCustomValidity('');
        }
    });
});