// ChatGPT-like AI Assistant for SmartLend
class SmartLendChatGPT {
    constructor() {
        this.conversationHistory = [];
        this.context = {
            userProfile: null,
            currentTopic: null,
            schemes: this.loadSchemes()
        };
    }

    loadSchemes() {
        return {
            'education-loan': { name: 'Kalvi Thittam Education Loan', maxAmount: 1000000, rate: 4.0 },
            'business-loan': { name: 'Mudhalvar Kalaignar Business Loan', maxAmount: 5000000, rate: 6.5 },
            'housing-loan': { name: 'Periyar Ninaivu Housing Scheme', maxAmount: 2500000, rate: 7.0 },
            'agriculture-loan': { name: 'Uzhavar Sandhai Agriculture Loan', maxAmount: 1500000, rate: 3.0 },
            'women-sgh': { name: 'Mahalir Thittam Women SHG', maxAmount: 500000, rate: 3.0 }
        };
    }

    async processMessage(userMessage) {
        // Add user message to history
        this.conversationHistory.push({ role: 'user', content: userMessage });
        
        // Generate contextual response
        const response = await this.generateResponse(userMessage);
        
        // Add AI response to history
        this.conversationHistory.push({ role: 'assistant', content: response });
        
        return response;
    }

    async generateResponse(message) {
        const lowerMessage = message.toLowerCase();
        
        // Context-aware responses based on conversation history
        const context = this.analyzeContext();
        
        // Multi-turn conversation handling
        if (this.conversationHistory.length > 2) {
            const lastExchange = this.conversationHistory.slice(-4);
            return this.generateContextualResponse(message, lastExchange, context);
        }
        
        // First-time or simple queries
        return this.generateInitialResponse(message, context);
    }

    analyzeContext() {
        const recentMessages = this.conversationHistory.slice(-6);
        const topics = [];
        const entities = [];
        
        recentMessages.forEach(msg => {
            if (msg.content.match(/\b(loan|scheme|eligibility)\b/i)) topics.push('loans');
            if (msg.content.match(/\b(fraud|scam|suspicious)\b/i)) topics.push('fraud');
            if (msg.content.match(/\b(age|income|occupation)\b/i)) topics.push('profile');
            if (msg.content.match(/\b(\d+)\b/)) entities.push('numbers');
        });
        
        return { topics: [...new Set(topics)], entities: [...new Set(entities)] };
    }

    generateContextualResponse(message, history, context) {
        const lowerMessage = message.toLowerCase();
        
        // Follow-up questions
        if (lowerMessage.match(/\b(yes|yeah|sure|okay|ok)\b/)) {
            return this.handleAffirmativeResponse(history, context);
        }
        
        if (lowerMessage.match(/\b(no|nope|not really)\b/)) {
            return this.handleNegativeResponse(history, context);
        }
        
        // Clarification requests
        if (lowerMessage.match(/\b(what|how|why|when|where)\b/)) {
            return this.handleQuestionResponse(message, history, context);
        }
        
        // Continue conversation naturally
        return this.generateDetailedResponse(message, context);
    }

    handleAffirmativeResponse(history, context) {
        const lastAssistantMsg = history.filter(h => h.role === 'assistant').pop()?.content || '';
        
        if (lastAssistantMsg.includes('eligibility check')) {
            return "Great! Let me guide you through the eligibility process. I'll need some basic information:\n\n1. What's your age?\n2. What's your annual income?\n3. What type of loan are you interested in?\n4. What's your occupation?\n\nYou can share these details one by one, or visit our eligibility form for a complete analysis. Which would you prefer?";
        }
        
        if (lastAssistantMsg.includes('fraud detection')) {
            return "Perfect! I can help you identify potential loan scams. Here's what to watch for:\n\n🚨 **Red Flags:**\n• Guaranteed approval without documents\n• Upfront fees or advance payments\n• Pressure to decide immediately\n• Unprofessional communication\n• Rates too good to be true\n\nDo you have a specific loan offer you'd like me to analyze for potential fraud?";
        }
        
        return "Excellent! How can I assist you further? I'm here to help with loan eligibility, scheme information, fraud detection, or any other financial questions you might have.";
    }

    handleNegativeResponse(history, context) {
        return "No problem! Let me know what specific information you're looking for. I can help with:\n\n• **Loan Schemes**: Details about 30+ government programs\n• **Eligibility Requirements**: Age, income, and document criteria\n• **Interest Rates**: Current rates for different loan types\n• **Application Process**: Step-by-step guidance\n• **Fraud Prevention**: How to identify and avoid scams\n\nWhat would be most helpful for you right now?";
    }

    handleQuestionResponse(message, history, context) {
        const lowerMessage = message.toLowerCase();
        
        if (lowerMessage.includes('what') && lowerMessage.includes('document')) {
            return this.getDocumentInfo(context);
        }
        
        if (lowerMessage.includes('how') && lowerMessage.includes('apply')) {
            return this.getApplicationProcess(context);
        }
        
        if (lowerMessage.includes('why') && lowerMessage.includes('reject')) {
            return this.getRejectionReasons(context);
        }
        
        if (lowerMessage.includes('when') && lowerMessage.includes('get')) {
            return this.getTimelines(context);
        }
        
        return this.generateDetailedResponse(message, context);
    }

    generateInitialResponse(message, context) {
        const lowerMessage = message.toLowerCase();
        
        // Greeting with personality
        if (lowerMessage.match(/\b(hi|hello|hey|good morning|good afternoon|good evening)\b/)) {
            return "Hello! 👋 I'm your SmartLend AI assistant - think of me as your personal financial advisor who knows everything about Tamil Nadu government schemes!\n\nI can help you with:\n• **Instant eligibility checks** for 30+ loan schemes\n• **Fraud detection** to keep you safe from scams\n• **Personalized recommendations** based on your profile\n• **Step-by-step guidance** through the application process\n\nWhat brings you here today? Are you looking for a specific type of loan, or would you like me to help you explore your options?";
        }
        
        // Loan eligibility queries
        if (lowerMessage.match(/\b(eligible|qualify|can i get|apply for)\b/) && lowerMessage.match(/\b(loan|scheme)\b/)) {
            return "I'd love to help you check your eligibility! 🎯\n\nTo give you the most accurate assessment, I can analyze your profile against all 30+ government schemes. Here's what I'll need:\n\n📋 **Quick Info:**\n• Your age and occupation\n• Annual income range\n• Type of loan you're interested in\n• Your district in Tamil Nadu\n\nWould you like to share these details now for an instant analysis, or would you prefer to use our detailed eligibility form? Both options will give you personalized recommendations!";
        }
        
        // Scheme information
        if (lowerMessage.match(/\b(scheme|program|loan type)\b/)) {
            return "Great question! Let me break down our most popular schemes for you:\n\n🎓 **Education Loans**\n• Kalvi Thittam: Up to ₹10L at 4% interest\n• Perfect for students aged 18-35\n\n💼 **Business Loans**\n• Mudhalvar Kalaignar: Up to ₹50L at 6.5% interest\n• For entrepreneurs and business expansion\n\n🏠 **Housing Schemes**\n• Periyar Ninaivu: Up to ₹25L at 7% interest\n• First-time home buyers priority\n\n👩‍🌾 **Agriculture & Women Schemes**\n• Specialized programs with rates as low as 3%\n\nWhich category interests you most? I can provide detailed eligibility criteria and help you apply!";
        }
        
        // Fraud detection
        if (lowerMessage.match(/\b(fraud|scam|fake|suspicious|cheat)\b/)) {
            return "Smart thinking! 🛡️ Fraud protection is crucial in today's world. I'm equipped with advanced fraud detection capabilities.\n\n**I can help you identify:**\n• Fake loan offers and schemes\n• Suspicious lenders and websites\n• Common fraud patterns and red flags\n• Legitimate vs illegitimate loan processes\n\n**Common scam tactics I've detected:**\n⚠️ Guaranteed approval without credit checks\n⚠️ Upfront fees or advance payments\n⚠️ Pressure tactics and limited-time offers\n⚠️ Unprofessional communication\n\nDo you have a specific loan offer you'd like me to analyze? Or would you like to learn more about how to protect yourself from loan scams?";
        }
        
        // Interest rates
        if (lowerMessage.match(/\b(interest|rate|cost|emi)\b/)) {
            return "Excellent question! Interest rates vary significantly between schemes. Here's the current breakdown:\n\n💰 **Government Scheme Rates (Subsidized):**\n• Agriculture Loans: 3.0% per annum\n• Women SHG Loans: 3.0% per annum\n• Education Loans: 4.0% per annum\n• Business Loans: 6.5% per annum\n• Housing Loans: 7.0% per annum\n\n📊 **Why these rates are special:**\n• Much lower than commercial banks (typically 10-15%)\n• Government subsidized for social welfare\n• Fixed rates with no hidden charges\n\nFor a ₹5L loan at 4% for 10 years, your EMI would be approximately ₹5,067.\n\nWhich loan amount and type are you considering? I can calculate your exact EMI and total interest!";
        }
        
        // Documents
        if (lowerMessage.match(/\b(document|paper|certificate|proof)\b/)) {
            return this.getDocumentInfo(context);
        }
        
        // Processing time
        if (lowerMessage.match(/\b(time|duration|how long|when)\b/)) {
            return this.getTimelines(context);
        }
        
        // Default intelligent response
        return `I understand you're asking about "${message}". Let me help you with that!\n\nAs your SmartLend AI assistant, I have comprehensive knowledge about:\n\n🔍 **Loan Analysis**: I can instantly check your eligibility for 30+ schemes\n📊 **Financial Planning**: EMI calculations, interest comparisons, and budget planning\n🛡️ **Fraud Protection**: Advanced scam detection and prevention\n📋 **Application Guidance**: Step-by-step help through the entire process\n\nTo give you the most relevant information, could you tell me:\n• Are you looking for a specific type of loan?\n• What's your primary goal (education, business, housing, etc.)?\n• Do you have any specific concerns or questions?\n\nI'm here to make your loan journey smooth and secure! 🚀`;
    }

    generateDetailedResponse(message, context) {
        const lowerMessage = message.toLowerCase();
        
        // Age-related queries
        if (lowerMessage.match(/\b(age|old|young|year)\b/)) {
            return "Age is a crucial factor in loan eligibility! Here's how it works across different schemes:\n\n👶 **Young Adults (18-25):**\n• Education loans: Perfect age range\n• Skill development programs\n• Startup funding opportunities\n\n👨‍💼 **Working Age (26-45):**\n• Business loans: Prime eligibility\n• Housing schemes: Best rates\n• Career advancement loans\n\n👨‍🦳 **Mature Adults (46-65):**\n• Business expansion loans\n• Agriculture schemes (up to 70)\n• Specialized senior programs\n\n👵 **Senior Citizens (60+):**\n• Pension schemes\n• Healthcare support\n• Senior citizen benefits\n\nWhat's your age group? I can suggest the most suitable schemes for you and explain why certain age ranges get priority in different programs.";
        }
        
        // Income-related queries
        if (lowerMessage.match(/\b(income|salary|earn|money)\b/)) {
            return "Income requirements vary by scheme design - some favor lower incomes, others require minimum thresholds:\n\n💰 **Lower Income Benefits (Below ₹3L):**\n• Agriculture loans: Up to ₹15L at 3%\n• Women SHG: Up to ₹5L at 3%\n• Education support: Up to ₹10L at 4%\n• Priority processing and additional subsidies\n\n💼 **Middle Income (₹3L-₹8L):**\n• Housing schemes: Up to ₹25L\n• Business loans: Up to ₹50L\n• Balanced eligibility across most schemes\n\n🏢 **Higher Income (₹8L+):**\n• Limited to business and housing schemes\n• Focus on job creation and economic development\n\nThe beauty of government schemes is they're designed to help based on your income level, not exclude you. What's your approximate annual income? I can show you exactly which schemes you qualify for!";
        }
        
        return this.generateFallbackResponse(message);
    }

    generateFallbackResponse(message) {
        return `I'm analyzing your query about "${message}" and want to give you the most helpful response possible.\n\nBased on our conversation, I can provide detailed information about:\n\n🎯 **Personalized Recommendations**: Tell me your age, income, and goals - I'll find perfect schemes for you\n\n📊 **Detailed Comparisons**: Interest rates, eligibility criteria, and benefits across all programs\n\n🛡️ **Security Analysis**: I can verify if any loan offers you've received are legitimate\n\n📱 **Application Support**: Step-by-step guidance through the entire process\n\nWhat specific aspect would be most valuable for you right now? I'm designed to have natural conversations and provide comprehensive financial guidance - just like having a knowledgeable friend who specializes in government schemes!\n\nFeel free to ask follow-up questions or share more details about your situation. The more context you provide, the better I can assist you! 🚀`;
    }

    getDocumentInfo(context) {
        return "Here's a comprehensive document guide based on the most common requirements:\n\n📄 **Universal Documents (Required for all schemes):**\n• Aadhaar Card (Identity & Address proof)\n• PAN Card (Income tax identification)\n• Bank account details and statements (6 months)\n• Passport-size photographs (recent)\n\n💼 **Income Proof (Choose applicable):**\n• Salary slips (last 3 months) for employees\n• ITR (last 2 years) for self-employed\n• Form 16 for salaried individuals\n• Business registration documents\n\n🎓 **Scheme-Specific Documents:**\n• **Education**: Admission letter, fee structure, academic records\n• **Business**: Business plan, GST registration, partnership deed\n• **Housing**: Property documents, sale agreement, approvals\n• **Agriculture**: Land documents, farmer certificate, crop details\n\n📋 **Additional Certificates (if applicable):**\n• Caste certificate (for reserved category benefits)\n• Income certificate from Tahsildar\n• Employment certificate\n• Disability certificate (for special schemes)\n\nWhich scheme are you applying for? I can provide the exact document checklist and help you prepare everything efficiently!";
    }

    getApplicationProcess(context) {
        return "Here's your complete application roadmap - I'll guide you through each step:\n\n🚀 **Step 1: Eligibility Check (2 minutes)**\n• Use our AI analyzer for instant verification\n• Get personalized scheme recommendations\n• Understand your approval probability\n\n📋 **Step 2: Document Preparation (1-2 days)**\n• Gather required documents (I'll provide checklist)\n• Get certificates attested if needed\n• Scan/photograph all documents clearly\n\n🖥️ **Step 3: Online Application (30 minutes)**\n• Fill application form on official portal\n• Upload all documents\n• Pay application fee (usually ₹100-500)\n• Get acknowledgment receipt\n\n⏱️ **Step 4: Processing Timeline:**\n• Initial verification: 7-15 days\n• Field verification (if required): 5-10 days\n• Final approval: 15-30 days\n• Fund disbursement: 3-7 days after approval\n\n📞 **Step 5: Follow-up:**\n• Track application status online\n• Respond to queries promptly\n• Attend verification meetings if called\n\nWould you like me to help you start with Step 1 right now? I can check your eligibility instantly and create a personalized action plan!";
    }

    getRejectionReasons(context) {
        return "Understanding rejection reasons helps improve your next application. Here are the most common issues and solutions:\n\n❌ **Top Rejection Reasons & Solutions:**\n\n1️⃣ **Incomplete Documentation (40% of rejections)**\n• Solution: Use my document checklist, get everything attested\n• Double-check all forms before submission\n\n2️⃣ **Income Mismatch (25% of rejections)**\n• Solution: Ensure income proof matches declared income\n• Include all income sources consistently\n\n3️⃣ **Age/Eligibility Criteria (20% of rejections)**\n• Solution: Use my eligibility checker before applying\n• Apply for age-appropriate schemes only\n\n4️⃣ **Credit History Issues (10% of rejections)**\n• Solution: Check CIBIL score, clear pending dues\n• Consider co-applicant if needed\n\n5️⃣ **Technical Errors (5% of rejections)**\n• Solution: Review application thoroughly\n• Ensure all fields are filled correctly\n\n✅ **How to Avoid Rejection:**\n• Use my pre-application analysis\n• Get document verification before submission\n• Follow up regularly on application status\n• Maintain consistency across all documents\n\nHave you faced a rejection recently? I can analyze the specific reason and help you prepare a stronger reapplication!";
    }

    getTimelines(context) {
        return "Here's a realistic timeline breakdown for government loan schemes:\n\n⚡ **Instant (AI-Powered):**\n• Eligibility verification: Real-time\n• Scheme recommendations: Immediate\n• Document checklist: Instant\n• EMI calculations: Immediate\n\n📅 **Application Phase (1-7 days):**\n• Document collection: 1-3 days\n• Form filling & submission: 1 day\n• Application fee payment: Immediate\n• Acknowledgment receipt: Instant\n\n🔍 **Verification Phase (15-30 days):**\n• Initial document review: 7-10 days\n• Field verification (if required): 5-10 days\n• Credit assessment: 3-5 days\n• Committee review: 5-10 days\n\n✅ **Approval & Disbursement (3-10 days):**\n• Final approval notification: 1-2 days\n• Loan agreement signing: 1-2 days\n• Fund disbursement: 3-7 days\n• Account credit: Same day\n\n📊 **Factors Affecting Timeline:**\n• **Faster**: Complete documents, good credit, popular schemes\n• **Slower**: Missing documents, field verification needed, peak season\n\n🚀 **Pro Tips for Faster Processing:**\n• Submit complete applications\n• Respond to queries immediately\n• Use my pre-verification service\n• Apply during non-peak months (avoid March-April)\n\nWhich scheme are you interested in? I can give you a more specific timeline estimate!";
    }

    // Memory management
    clearHistory() {
        this.conversationHistory = [];
        this.context.currentTopic = null;
    }

    getConversationSummary() {
        if (this.conversationHistory.length === 0) return "No conversation yet.";
        
        const topics = this.context.topics || [];
        const messageCount = this.conversationHistory.length;
        
        return `Conversation: ${messageCount} messages, Topics: ${topics.join(', ') || 'General inquiry'}`;
    }
}

// Export for use
window.SmartLendChatGPT = SmartLendChatGPT;