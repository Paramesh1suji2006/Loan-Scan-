// Clear All Registered Accounts Script
document.addEventListener('DOMContentLoaded', function() {
    // Initialize backend
    const backend = new LoanScamBackend();
    
    // Clear all accounts
    const result = backend.clearAllAccounts();
    
    console.log('Account Deletion Result:', result);
    alert(`${result.message}\nDeleted Count: ${result.deletedCount}`);
});