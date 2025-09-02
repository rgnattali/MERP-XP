// Variáveis globais
let totalXP = 0;
let history = [];

// Elementos DOM
const levelInput = document.getElementById('level');
const totalXPSpan = document.getElementById('total-xp');
const historyList = document.getElementById('history-list');

// Funções de cálculo de XP para cada seção
function calculateHitsXP(value) {
    return parseInt(value);
}

function calculateCriticalXP(opponentLevel, criticalType) {
    if (opponentLevel === 'self') {
        const selfValues = { 'A': 100, 'B': 200, 'C': 300, 'D': 400, 'E': 500 };
        return selfValues[criticalType];
    }
    
    opponentLevel = parseInt(opponentLevel);
    
    // Tabela oficial de valores de críticos do MERP
    const criticalTable = {
        '0': { 'A': 3, 'B': 5, 'C': 8, 'D': 10, 'E': 13 },
        '1': { 'A': 5, 'B': 10, 'C': 15, 'D': 20, 'E': 25 },
        '2': { 'A': 10, 'B': 20, 'C': 30, 'D': 40, 'E': 50 },
        '3': { 'A': 15, 'B': 30, 'C': 45, 'D': 60, 'E': 75 },
        '4': { 'A': 20, 'B': 40, 'C': 60, 'D': 80, 'E': 100 },
        '5': { 'A': 25, 'B': 50, 'C': 75, 'D': 100, 'E': 125 },
        '6': { 'A': 30, 'B': 60, 'C': 90, 'D': 120, 'E': 150 },
        '7': { 'A': 35, 'B': 70, 'C': 105, 'D': 140, 'E': 175 },
        '8': { 'A': 40, 'B': 80, 'C': 120, 'D': 160, 'E': 200 },
        '9': { 'A': 45, 'B': 90, 'C': 135, 'D': 180, 'E': 225 },
        '10': { 'A': 50, 'B': 100, 'C': 150, 'D': 200, 'E': 250 }
    };
    
    // Para níveis acima de 10
    if (opponentLevel > 10) {
        const increments = { 'A': 5, 'B': 10, 'C': 15, 'D': 20, 'E': 25 };
        const baseValues = criticalTable['10'];
        const levelsAbove = opponentLevel - 10;
        return baseValues[criticalType] + (increments[criticalType] * levelsAbove);
    }
    
    // Para níveis de 0 a 10, usar a tabela oficial
    return criticalTable[opponentLevel.toString()][criticalType];
}

function calculateKillXP(opponentLevel) {
    const level = parseInt(levelInput.value);
    opponentLevel = parseInt(opponentLevel);
    
    // Tabela de XP para kills baseada nos novos valores fornecidos
    // Matriz onde [oponenteLevel][personagemLevel] = XP
    const killXPTable = {
        '0': [0, 50, 45, 40, 35, 30, 25, 20, 15, 10, 5],
        '1': [0, 200, 150, 130, 110, 100, 90, 80, 70, 60, 50],
        '2': [0, 250, 200, 150, 130, 110, 100, 90, 80, 70, 60],
        '3': [0, 300, 250, 200, 150, 130, 110, 100, 90, 80, 70],
        '4': [0, 350, 300, 250, 200, 150, 130, 110, 100, 90, 80],
        '5': [0, 400, 350, 300, 250, 200, 150, 130, 110, 100, 90],
        '6': [0, 450, 400, 350, 300, 250, 200, 150, 130, 110, 100],
        '7': [0, 500, 450, 400, 350, 300, 250, 200, 150, 130, 110],
        '8': [0, 550, 500, 450, 400, 350, 300, 250, 200, 150, 130],
        '9': [0, 600, 550, 500, 450, 400, 350, 300, 250, 200, 150],
        '10': [0, 650, 600, 550, 500, 450, 400, 350, 300, 250, 200]
    };
    
    // Garantir que os níveis estejam dentro dos limites
    const oppLevel = Math.min(Math.max(opponentLevel, 0), 10);
    const charLevel = Math.min(Math.max(level, 1), 10);
    
    // Para oponentes de nível 0-10
    let xp = killXPTable[oppLevel][charLevel];
    
    // Para oponentes acima do nível 10
    // Usar o valor do nível 10 como base e adicionar +50XP por nível acima de 10
    if (opponentLevel > 10) {
        const baseXP = killXPTable['10'][charLevel];
        const levelsAbove10 = opponentLevel - 10;
        xp = baseXP + (levelsAbove10 * 50);
    }
    
    return xp;
}

function calculateManeuverXP(difficulty) {
    return parseInt(difficulty);
}

function calculateSpellXP(spellLevel) {
    const level = parseInt(levelInput.value);
    spellLevel = parseInt(spellLevel);
    
    // Para personagem nível 1: 100XP para qualquer spell (1-10)
    if (level === 1) {
        return 100;
    }
    
    // Para personagem nível 2-10:
    // O personagem ganha (100 - (10 * (level - spellLevel))) XP
    // Mas nunca menos que (10 * spellLevel) XP
    
    // Se o spell level for maior ou igual ao personagem level: 100XP
    if (spellLevel >= level) {
        return 100;
    }
    
    // Se o spell level for menor que o personagem level:
    // XP = 100 - (10 * (level - spellLevel))
    const xp = 100 - (10 * (level - spellLevel));
    
    // Mínimo de 10 * spellLevel (para garantir progressão)
    return Math.max(xp, 10 * spellLevel);
}

function calculateMiscXP(value) {
    return parseInt(value);
}

function calculateTravelXP(value) {
    return parseInt(value);
}

function calculateIdeaXP(value) {
    return parseInt(value);
}

// Funções para adicionar XP de cada seção
function addHits() {
    const input = document.getElementById('hits-input');
    const xpElement = document.getElementById('hits-xp');
    
    const value = input.value;
    const xp = calculateHitsXP(value);
    
    addToTotal('HITS', xp, value);
    updateSectionXP(xpElement, xp);
    input.value = '0';
}

function addCritical() {
    const opponentLevelSelect = document.getElementById('critical-opponent-level');
    const criticalTypeSelect = document.getElementById('critical-type');
    const xpElement = document.getElementById('criticals-xp');
    
    const opponentLevel = opponentLevelSelect.value;
    const criticalType = criticalTypeSelect.value;
    const xp = calculateCriticalXP(opponentLevel, criticalType);
    
    addToTotal('CRITICALS', xp, `${criticalType} (Nível ${opponentLevel})`);
    updateSectionXP(xpElement, xp);
}

function addKill() {
    const input = document.getElementById('kill-level');
    const xpElement = document.getElementById('kills-xp');
    
    const opponentLevel = input.value;
    const xp = calculateKillXP(opponentLevel);
    
    addToTotal('KILLS', xp, `Nível ${opponentLevel}`);
    updateSectionXP(xpElement, xp);
    input.value = '0';
}

function addManeuver() {
    const select = document.getElementById('maneuver-difficulty');
    const xpElement = document.getElementById('maneuvers-xp');
    
    const difficulty = select.value;
    const difficultyText = select.options[select.selectedIndex].text;
    const xp = calculateManeuverXP(difficulty);
    
    addToTotal('MANEUVERS', xp, difficultyText);
    updateSectionXP(xpElement, xp);
}

function addSpell() {
    const input = document.getElementById('spell-level');
    const xpElement = document.getElementById('spells-xp');
    
    const spellLevel = input.value;
    const xp = calculateSpellXP(spellLevel);
    
    addToTotal('SPELLS', xp, `Nível ${spellLevel}`);
    updateSectionXP(xpElement, xp);
    input.value = '1';
}

function addMisc() {
    const input = document.getElementById('misc-input');
    const xpElement = document.getElementById('misc-xp');
    
    const value = input.value;
    const xp = calculateMiscXP(value);
    
    addToTotal('MISC', xp, value);
    updateSectionXP(xpElement, xp);
    input.value = '0';
}

function addTravel() {
    const input = document.getElementById('travels-input');
    const xpElement = document.getElementById('travels-xp');
    
    const value = input.value;
    const xp = calculateTravelXP(value);
    
    addToTotal('TRAVELS', xp, value);
    updateSectionXP(xpElement, xp);
    input.value = '0';
}

function addIdea() {
    const input = document.getElementById('ideas-input');
    const xpElement = document.getElementById('ideas-xp');
    
    const value = input.value;
    const xp = calculateIdeaXP(value);
    
    addToTotal('IDEAS', xp, value);
    updateSectionXP(xpElement, xp);
    input.value = '0';
}

// Funções auxiliares
function addToTotal(section, xp, details) {
    totalXP += xp;
    totalXPSpan.textContent = totalXP;
    
    // Adicionar ao histórico
    history.push({
        section,
        xp,
        details,
        total: totalXP
    });
    
    updateHistory();
}

function updateSectionXP(element, xp) {
    const currentXP = parseInt(element.textContent);
    element.textContent = currentXP + xp;
}

function updateHistory() {
    historyList.innerHTML = '';
    
    history.forEach((item, index) => {
        const div = document.createElement('div');
        div.className = 'history-item';
        div.textContent = `${item.section}: +${item.xp} XP (${item.details}) - Total: ${item.total} XP`;
        historyList.appendChild(div);
    });
    
    // Rolagem automática para o final
    historyList.scrollTop = historyList.scrollHeight;
}

function undoLast() {
    if (history.length === 0) return;
    
    const lastAction = history.pop();
    totalXP -= lastAction.xp;
    totalXPSpan.textContent = totalXP;
    
    // Atualizar a seção correspondente
    const sectionId = `${lastAction.section.toLowerCase()}-xp`;
    const sectionElement = document.getElementById(sectionId);
    
    if (sectionElement) {
        const currentXP = parseInt(sectionElement.textContent);
        sectionElement.textContent = currentXP - lastAction.xp;
    }
    
    updateHistory();
}

function clearAll() {
    if (confirm('Tem certeza que deseja limpar todos os dados?')) {
        totalXP = 0;
        history = [];
        
        // Resetar todos os valores de XP
        document.querySelectorAll('[id$="-xp"]').forEach(element => {
            if (element.id !== 'total-xp') {
                element.textContent = '0';
            }
        });
        
        totalXPSpan.textContent = '0';
        historyList.innerHTML = '';
        
        // Resetar inputs
        document.getElementById('hits-input').value = '0';
        document.getElementById('kill-level').value = '0';
        document.getElementById('spell-level').value = '1';
        document.getElementById('misc-input').value = '0';
        document.getElementById('travels-input').value = '0';
        document.getElementById('ideas-input').value = '0';
    }
}