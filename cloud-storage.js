// Google Cloud Storage Integration
class CloudStorage {
    constructor() {
        this.isOnline = navigator.onLine;
        this.initializeFirebase();
    }

    async initializeFirebase() {
        try {
            // For demo purposes, using REST API calls to Firebase
            this.baseUrl = 'https://firestore.googleapis.com/v1/projects/loanscam-project/databases/(default)/documents';
            console.log('Firebase initialized for cloud storage');
        } catch (error) {
            console.error('Firebase initialization failed:', error);
            this.fallbackToLocal();
        }
    }

    fallbackToLocal() {
        console.log('Using localStorage as fallback');
        this.isOnline = false;
    }

    async saveUser(userData) {
        if (this.isOnline) {
            try {
                const response = await fetch(`${this.baseUrl}/users`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        fields: {
                            email: { stringValue: userData.email },
                            phone: { stringValue: userData.phone },
                            password: { stringValue: userData.password },
                            createdAt: { timestampValue: new Date().toISOString() }
                        }
                    })
                });
                return await response.json();
            } catch (error) {
                console.error('Cloud save failed:', error);
                return this.saveToLocal('registeredUsers', userData);
            }
        } else {
            return this.saveToLocal('registeredUsers', userData);
        }
    }

    async saveApplication(applicationData) {
        if (this.isOnline) {
            try {
                const response = await fetch(`${this.baseUrl}/applications`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        fields: {
                            userId: { stringValue: applicationData.userId || 'anonymous' },
                            schemeType: { stringValue: applicationData['scheme-type'] },
                            age: { integerValue: applicationData.age },
                            income: { integerValue: applicationData.income },
                            loanAmount: { integerValue: applicationData['loan-amount'] },
                            district: { stringValue: applicationData.district },
                            occupation: { stringValue: applicationData.occupation },
                            gender: { stringValue: applicationData.gender },
                            submittedAt: { timestampValue: new Date().toISOString() }
                        }
                    })
                });
                return await response.json();
            } catch (error) {
                console.error('Cloud save failed:', error);
                return this.saveToLocal('applications', applicationData);
            }
        } else {
            return this.saveToLocal('applications', applicationData);
        }
    }

    async saveFraudReport(fraudData) {
        if (this.isOnline) {
            try {
                const response = await fetch(`${this.baseUrl}/fraudReports`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        fields: {
                            applicationId: { stringValue: fraudData.applicationId },
                            riskLevel: { stringValue: fraudData.level },
                            riskScore: { integerValue: fraudData.score },
                            flags: { arrayValue: { values: fraudData.flags.map(flag => ({ stringValue: flag })) } },
                            recommendation: { stringValue: fraudData.recommendation },
                            detectedAt: { timestampValue: new Date().toISOString() }
                        }
                    })
                });
                return await response.json();
            } catch (error) {
                console.error('Cloud save failed:', error);
                return this.saveToLocal('fraudReports', fraudData);
            }
        } else {
            return this.saveToLocal('fraudReports', fraudData);
        }
    }

    async getUsers() {
        if (this.isOnline) {
            try {
                const response = await fetch(`${this.baseUrl}/users`);
                const data = await response.json();
                return this.parseFirestoreData(data.documents || []);
            } catch (error) {
                console.error('Cloud fetch failed:', error);
                return this.getFromLocal('registeredUsers');
            }
        } else {
            return this.getFromLocal('registeredUsers');
        }
    }

    async getApplications() {
        if (this.isOnline) {
            try {
                const response = await fetch(`${this.baseUrl}/applications`);
                const data = await response.json();
                return this.parseFirestoreData(data.documents || []);
            } catch (error) {
                console.error('Cloud fetch failed:', error);
                return this.getFromLocal('applications');
            }
        } else {
            return this.getFromLocal('applications');
        }
    }

    parseFirestoreData(documents) {
        return documents.map(doc => {
            const data = {};
            for (const [key, value] of Object.entries(doc.fields)) {
                if (value.stringValue) data[key] = value.stringValue;
                if (value.integerValue) data[key] = parseInt(value.integerValue);
                if (value.timestampValue) data[key] = value.timestampValue;
                if (value.arrayValue) data[key] = value.arrayValue.values.map(v => v.stringValue);
            }
            return data;
        });
    }

    saveToLocal(key, data) {
        const existing = JSON.parse(localStorage.getItem(key) || '[]');
        existing.push({ ...data, id: Date.now().toString() });
        localStorage.setItem(key, JSON.stringify(existing));
        return { success: true, id: existing[existing.length - 1].id };
    }

    getFromLocal(key) {
        return JSON.parse(localStorage.getItem(key) || '[]');
    }

    async syncToCloud() {
        if (!this.isOnline) return;
        
        // Sync localStorage data to cloud
        const users = this.getFromLocal('registeredUsers');
        const applications = this.getFromLocal('applications');
        const fraudReports = this.getFromLocal('fraudReports');

        for (const user of users) {
            if (!user.synced) {
                await this.saveUser(user);
                user.synced = true;
            }
        }

        localStorage.setItem('registeredUsers', JSON.stringify(users));
        console.log('Data synced to Google Cloud');
    }
}

// Export for global use
window.CloudStorage = CloudStorage;