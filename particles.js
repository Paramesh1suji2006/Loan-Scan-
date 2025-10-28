// Universal AI Elements System
function createAIElements() {
    const aiContainer = document.querySelector('.particles') || document.querySelector('.ai-elements');
    if (!aiContainer) return;
    
    // Clear existing elements
    aiContainer.innerHTML = '';
    
    // Create neural nodes
    for (let i = 0; i < 15; i++) {
        const node = document.createElement('div');
        node.className = 'neural-node';
        node.style.left = Math.random() * 100 + '%';
        node.style.animationDelay = Math.random() * 10 + 's';
        node.style.animationDuration = (Math.random() * 5 + 8) + 's';
        aiContainer.appendChild(node);
    }
    
    // Create code symbols
    const codeSymbols = ['{ }', '< >', '[ ]', '( )', '&&', '||', '==', '!=', '=>', '++', '--', 'AI', 'ML', 'NN'];
    for (let i = 0; i < 8; i++) {
        const symbol = document.createElement('div');
        symbol.className = 'code-symbol';
        symbol.textContent = codeSymbols[Math.floor(Math.random() * codeSymbols.length)];
        symbol.style.left = Math.random() * 100 + '%';
        symbol.style.animationDelay = Math.random() * 12 + 's';
        symbol.style.animationDuration = (Math.random() * 4 + 10) + 's';
        aiContainer.appendChild(symbol);
    }
    
    // Create money emojis
    const moneyEmojis = ['💰', '💵', '💴', '💶', '💷', '🪙', '💳', '💸'];
    for (let i = 0; i < 6; i++) {
        const money = document.createElement('div');
        money.className = 'money-emoji';
        money.textContent = moneyEmojis[Math.floor(Math.random() * moneyEmojis.length)];
        money.style.left = Math.random() * 100 + '%';
        money.style.animationDelay = Math.random() * 8 + 's';
        money.style.animationDuration = (Math.random() * 3 + 6) + 's';
        aiContainer.appendChild(money);
    }
    
    // Create document emojis
    const documentEmojis = ['📄', '📃', '📋', '📊', '📈', '📉', '🗂️', '📑', '🧾', '📝'];
    for (let i = 0; i < 3; i++) {
        const document = document.createElement('div');
        document.className = 'document-emoji';
        document.textContent = documentEmojis[Math.floor(Math.random() * documentEmojis.length)];
        document.style.left = Math.random() * 100 + '%';
        document.style.animationDelay = Math.random() * 10 + 's';
        document.style.animationDuration = (Math.random() * 4 + 8) + 's';
        aiContainer.appendChild(document);
    }
    
    // Create cyber crime emojis
    const cyberEmojis = ['🔒', '🔐', '🛡️', '⚠️', '🚨', '🔍', '👮', '🕵️', '💻', '🌐', '🔓', '⛔'];
    for (let i = 0; i < 4; i++) {
        const cyber = document.createElement('div');
        cyber.className = 'cyber-emoji';
        cyber.textContent = cyberEmojis[Math.floor(Math.random() * cyberEmojis.length)];
        cyber.style.left = Math.random() * 100 + '%';
        cyber.style.animationDelay = Math.random() * 9 + 's';
        cyber.style.animationDuration = (Math.random() * 3 + 7) + 's';
        aiContainer.appendChild(cyber);
    }
}

// Initialize AI elements when DOM is loaded
document.addEventListener('DOMContentLoaded', createAIElements);

// Recreate elements every 30 seconds for continuous effect
setInterval(createAIElements, 30000);