// ==============================
// DOM Elements
// ==============================

const input = document.getElementById('inputBox');
const buttonsContainer = document.querySelector('.buttons');

// ==============================
// Calculator State
// ==============================

let expression = '';

// ==============================
// Update Display
// ==============================

const updateDisplay = () => {
  input.value = expression;
};

// ==============================
// Clear Calculator
// ==============================

const clearCalculator = () => {
  expression = '';
  updateDisplay();
};

// ==============================
// Delete Last Character
// ==============================

const deleteLast = () => {
  expression = expression.slice(0, -1);
  updateDisplay();
};

// ==============================
// Calculate Expression
// ==============================

// Safely evaluates basic arithmetic without eval()
const calculate = (value) => {
  const tokens = value.match(/\d*\.?\d+|[+\-*/%]/g);

  if (!tokens || tokens.join('') !== value) {
    throw new Error('Invalid expression');
  }

  let position = 0;

  const parseExpression = () => {
    let result = parseTerm();

    while (tokens[position] === '+' || tokens[position] === '-') {
      const operator = tokens[position++];
      const next = parseTerm();

      result = operator === '+' ? result + next : result - next;
    }

    return result;
  };

  const parseTerm = () => {
    let result = parseUnary();

    while (tokens[position] === '*' || tokens[position] === '/') {
      const operator = tokens[position++];
      const next = parseUnary();

      if (operator === '/' && next === 0) {
        throw new Error('Cannot divide by zero');
      }

      result = operator === '*' ? result * next : result / next;
    }

    return result;
  };

  const parseUnary = () => {
    if (tokens[position] === '+') {
      position++;
      return parseUnary();
    }

    if (tokens[position] === '-') {
      position++;
      return -parseUnary();
    }

    let result = Number(tokens[position++]);

    if (!Number.isFinite(result)) {
      throw new Error('Invalid number');
    }

    while (tokens[position] === '%') {
      position++;
      result /= 100;
    }

    return result;
  };

  const result = parseExpression();

  if (position !== tokens.length || !Number.isFinite(result)) {
    throw new Error('Invalid expression');
  }

  return Number(result.toPrecision(12)).toString();
};

// ==============================
// Handle Calculation
// ==============================

const handleCalculate = () => {
  if (!expression) return;

  try {
    expression = calculate(expression);
    updateDisplay();
  } catch (error) {
    input.value = 'Error';
    expression = '';
  }
};

// ==============================
// Handle Button Input
// ==============================

const handleInput = (value) => {
  const operators = ['+', '-', '*', '/'];

  const lastChar = expression.slice(-1);

  // Handle decimal point
  if (value === '.') {
    const currentNumber = expression.split(/[+\-*/%]/).pop();

    if (currentNumber.includes('.')) return;

    if (!currentNumber) {
      expression += '0';
    }
  }

  // Prevent consecutive operators
  if (operators.includes(value)) {
    if (!expression && value !== '-') return;

    if (operators.includes(lastChar)) {
      expression = expression.slice(0, -1);
    }

    if (lastChar === '%') {
      // Continue after a percentage
    }
  }

  // Percentage must follow a number
  if (value === '%' && !/[0-9]$/.test(expression)) {
    return;
  }

  // Prevent invalid input sequences
  if (value === '00' && !expression) {
    expression = '0';
    updateDisplay();
    return;
  }

  if (expression.length >= 30) return;

  expression += value;
  updateDisplay();
};

// ==============================
// Button Event Listener
// ==============================

buttonsContainer.addEventListener('click', (event) => {
  const button = event.target.closest('button');

  if (!button) return;

  const action = button.dataset.action;
  const value = button.dataset.value;

  if (action === 'clear') {
    clearCalculator();
  } else if (action === 'delete') {
    deleteLast();
  } else if (action === 'calculate') {
    handleCalculate();
  } else if (value !== undefined) {
    handleInput(value);
  }
});
