// Enhanced Login/Signup with Amazon-like validation
let isLoginMode = true;
let captchaAnswer = 0;

document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('auth-form');
    const formTitle = document.getElementById('form-title');
    const submitBtn = document.getElementById('submit-btn');
    const switchText = document.getElementById('switch-text');
    const switchLink = document.getElementById('switch-link');
    
    // Initialize
    generateCaptcha();
    setupPasswordValidation();
    setupRealTimeValidation();

    // Toggle between login and signup
    switchLink.addEventListener('click', function(e) {
        e.preventDefault();
        toggleMode();
    });

    // Form submission with validation
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        if (validateForm()) {
            const formData = new FormData(form);
            const userData = Object.fromEntries(formData);
            
            if (isLoginMode) {
                handleLogin(userData);
            } else {
                handleSignup(userData);
            }
        }
    });

    // Forgot password
    document.getElementById('forgot-password')?.addEventListener('click', function(e) {
        e.preventDefault();
        handleForgotPassword();
    });

    function toggleMode() {
        isLoginMode = !isLoginMode;
        const signupFields = document.querySelectorAll('.signup-fields');
        const loginFields = document.querySelectorAll('.login-fields');
        
        if (isLoginMode) {
            formTitle.textContent = 'Sign in to LoanScam';
            submitBtn.textContent = 'Sign In';
            switchText.textContent = 'New to LoanScam?';
            switchLink.textContent = 'Create account';
            
            signupFields.forEach(field => field.style.display = 'none');
            loginFields.forEach(field => field.style.display = 'block');
            
            // Remove required attributes for signup fields
            document.getElementById('name').removeAttribute('required');
            document.getElementById('phone').removeAttribute('required');
            document.getElementById('confirm-password').removeAttribute('required');
            document.getElementById('terms').removeAttribute('required');
        } else {
            formTitle.textContent = 'Create LoanScam Account';
            submitBtn.textContent = 'Create Account';
            switchText.textContent = 'Already have an account?';
            switchLink.textContent = 'Sign in';
            
            signupFields.forEach(field => field.style.display = 'block');
            loginFields.forEach(field => field.style.display = 'none');
            
            // Add required attributes for signup fields
            document.getElementById('name').setAttribute('required', '');
            document.getElementById('phone').setAttribute('required', '');
            document.getElementById('confirm-password').setAttribute('required', '');
            document.getElementById('terms').setAttribute('required', '');
            
            generateCaptcha();
        }
        
        clearErrors();
    }

    function setupPasswordValidation() {
        const passwordInput = document.getElementById('password');
        const requirementsDiv = document.getElementById('password-requirements');
        
        passwordInput.addEventListener('focus', function() {
            if (!isLoginMode) {
                requirementsDiv.style.display = 'block';
            }
        });
        
        passwordInput.addEventListener('input', function() {
            if (!isLoginMode) {
                validatePasswordRequirements(this.value);
            }
        });
    }

    function validatePasswordRequirements(password) {
        const requirements = {
            'req-length': password.length >= 8,
            'req-uppercase': /[A-Z]/.test(password),
            'req-lowercase': /[a-z]/.test(password),
            'req-number': /\d/.test(password),
            'req-special': /[!@#$%^&*]/.test(password)
        };
        
        Object.keys(requirements).forEach(reqId => {
            const element = document.getElementById(reqId);
            if (requirements[reqId]) {
                element.classList.add('valid');
                element.classList.remove('invalid');
            } else {
                element.classList.add('invalid');
                element.classList.remove('valid');
            }
        });
    }

    function setupRealTimeValidation() {
        // Email validation
        document.getElementById('email').addEventListener('blur', function() {
            validateEmail(this.value);
        });
        
        // Phone validation
        document.getElementById('phone').addEventListener('input', function() {
            this.value = this.value.replace(/\D/g, '').substring(0, 10);
            if (this.value.length === 10) {
                validatePhone(this.value);
            }
        });
        
        // Name validation
        document.getElementById('name').addEventListener('input', function() {
            this.value = this.value.replace(/[^a-zA-Z\s]/g, '');
        });
        
        // Confirm password validation
        document.getElementById('confirm-password').addEventListener('input', function() {
            validatePasswordMatch();
        });
    }

    function validateForm() {
        let isValid = true;
        clearErrors();
        
        // Email validation
        const email = document.getElementById('email').value;
        if (!validateEmail(email)) isValid = false;
        
        // Password validation
        const password = document.getElementById('password').value;
        if (!validatePassword(password)) isValid = false;
        
        if (!isLoginMode) {
            // Name validation
            const name = document.getElementById('name').value;
            if (!validateName(name)) isValid = false;
            
            // Phone validation
            const phone = document.getElementById('phone').value;
            if (!validatePhone(phone)) isValid = false;
            
            // Confirm password validation
            if (!validatePasswordMatch()) isValid = false;
            
            // Terms validation
            if (!document.getElementById('terms').checked) {
                showError('terms-error', 'You must agree to the Terms of Service');
                isValid = false;
            }
            
            // Captcha validation
            const captchaInput = document.getElementById('captcha-answer').value;
            if (parseInt(captchaInput) !== captchaAnswer) {
                showError('captcha-error', 'Incorrect answer. Please try again.');
                generateCaptcha();
                isValid = false;
            }
        }
        
        return isValid;
    }

    function validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email) {
            showError('email-error', 'Email is required');
            return false;
        }
        if (!emailRegex.test(email)) {
            showError('email-error', 'Please enter a valid email address');
            return false;
        }
        return true;
    }

    function validatePassword(password) {
        if (!password) {
            showError('password-error', 'Password is required');
            return false;
        }
        
        if (isLoginMode) return true;
        
        if (password.length < 8) {
            showError('password-error', 'Password must be at least 8 characters');
            return false;
        }
        if (!/[A-Z]/.test(password)) {
            showError('password-error', 'Password must contain an uppercase letter');
            return false;
        }
        if (!/[a-z]/.test(password)) {
            showError('password-error', 'Password must contain a lowercase letter');
            return false;
        }
        if (!/\d/.test(password)) {
            showError('password-error', 'Password must contain a number');
            return false;
        }
        if (!/[!@#$%^&*]/.test(password)) {
            showError('password-error', 'Password must contain a special character');
            return false;
        }
        return true;
    }

    function validateName(name) {
        if (!name || name.trim().length < 2) {
            showError('name-error', 'Please enter your full name (minimum 2 characters)');
            return false;
        }
        return true;
    }

    function validatePhone(phone) {
        if (!phone || phone.length !== 10) {
            showError('phone-error', 'Please enter a valid 10-digit phone number');
            return false;
        }
        if (!/^[6-9]/.test(phone)) {
            showError('phone-error', 'Phone number must start with 6, 7, 8, or 9');
            return false;
        }
        return true;
    }

    function validatePasswordMatch() {
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirm-password').value;
        
        if (confirmPassword && password !== confirmPassword) {
            showError('confirm-password-error', 'Passwords do not match');
            return false;
        }
        return true;
    }

    function generateCaptcha() {
        const num1 = Math.floor(Math.random() * 10) + 1;
        const num2 = Math.floor(Math.random() * 10) + 1;
        captchaAnswer = num1 + num2;
        document.getElementById('captcha-question').textContent = `${num1} + ${num2}`;
        document.getElementById('captcha-answer').value = '';
    }

    function showError(elementId, message) {
        const errorElement = document.getElementById(elementId);
        if (errorElement) {
            errorElement.textContent = message;
            errorElement.style.display = 'block';
        }
    }

    function clearErrors() {
        const errorElements = document.querySelectorAll('.error-message');
        errorElements.forEach(element => {
            element.style.display = 'none';
            element.textContent = '';
        });
    }

    async function handleLogin(userData) {
        // Get users from cloud storage
        let registeredUsers = [];
        if (window.cloudStorage) {
            registeredUsers = await window.cloudStorage.getUsers();
        }
        
        // Fallback to local storage
        if (registeredUsers.length === 0) {
            registeredUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
        }
        const userExists = registeredUsers.find(user => user.email === userData.email && user.password === userData.password);
        
        if (!userExists) {
            showError('email-error', 'Account not found. Please create an account first.');
            return;
        }
        
        // Simulate login process
        submitBtn.disabled = true;
        submitBtn.textContent = 'Signing in...';
        
        setTimeout(() => {
            // Simulate successful login
            localStorage.setItem('userLoggedIn', 'true');
            localStorage.setItem('userEmail', userData.email);
            
            alert('Welcome back! Login successful.');
            window.location.href = 'index.html';
        }, 1500);
    }

    function handleSignup(userData) {
        // Check if email already exists
        const registeredUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
        const emailExists = registeredUsers.find(user => user.email === userData.email);
        
        if (emailExists) {
            showError('email-error', 'Email already registered. Please sign in instead.');
            return;
        }
        
        // Simulate signup process
        submitBtn.disabled = true;
        submitBtn.textContent = 'Creating account...';
        
        setTimeout(() => {
            // Store user data
            const newUser = {
                name: userData.name,
                email: userData.email,
                password: userData.password,
                phone: userData.phone,
                createdAt: new Date().toISOString()
            };
            
            // Save to cloud storage
            if (window.cloudStorage) {
                window.cloudStorage.saveUser(newUser);
            }
            
            registeredUsers.push(newUser);
            localStorage.setItem('registeredUsers', JSON.stringify(registeredUsers));
            
            // Send SMS to registered mobile number
            sendSMS(userData.phone, userData.name);
            
            // Simulate successful signup
            alert('LoanScam Eligibility Account has been created successfully! SMS sent to your registered mobile number.');
            toggleMode(); // Switch to login mode
            
            // Pre-fill email
            document.getElementById('email').value = userData.email;
            
            submitBtn.disabled = false;
        }, 2000);
    }

    function handleForgotPassword() {
        const email = prompt('Enter your email address to reset password:');
        if (email && validateEmail(email)) {
            alert('Password reset link has been sent to your email address.');
        }
    }
    
    function sendSMS(phoneNumber, userName) {
        const message = `Dear ${userName}, Your LoanScam Eligibility Account has been created successfully! You can now login and check your loan eligibility. Thank you for choosing LoanScam. - Team LoanScam`;
        
        // Send SMS using Twilio API (production implementation)
        fetch('https://api.twilio.com/2010-04-01/Accounts/YOUR_ACCOUNT_SID/Messages.json', {
            method: 'POST',
            headers: {
                'Authorization': 'Basic ' + btoa('YOUR_ACCOUNT_SID:YOUR_AUTH_TOKEN'),
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: new URLSearchParams({
                'From': '+1234567890', // Your Twilio phone number
                'To': '+91' + phoneNumber,
                'Body': message
            })
        })
        .then(response => response.json())
        .then(data => {
            console.log('SMS sent successfully:', data);
        })
        .catch(error => {
            console.error('SMS sending failed:', error);
            // Fallback: simulate SMS for demo
            console.log(`SMS would be sent to ${phoneNumber}: ${message}`);
        });
    }
});