const display = document.getElementById('display');

let currentInput = '0';      // то, что видно на дисплее
let previousInput = null;    // предыдущее число
let operator = null;         // текущая операция
let waitingForSecondNumber = false; // флаг, что сейчас будем вводить второе число

// Обновление дисплея
function updateDisplay() {
  // Обрезаем длинные числа, чтобы влезали
  if (currentInput.length > 12) {
    display.textContent = parseFloat(currentInput).toExponential(4);
  } else {
    display.textContent = currentInput;
  }
}

// Добавление цифры или точки
function inputDigit(digit) {
  if (waitingForSecondNumber) {
    currentInput = digit;
    waitingForSecondNumber = false;
  } else {
    if (digit === '.' && currentInput.includes('.')) return;
    if (currentInput === '0' && digit !== '.') {
      currentInput = digit;
    } else {
      currentInput += digit;
    }
  }
}

// Выполнение операции
function handleOperator(nextOperator) {
  const inputValue = parseFloat(currentInput);

  if (operator && waitingForSecondNumber) {
    // Если пользователь просто сменил оператор, обновляем и выходим
    operator = nextOperator;
    return;
  }

  if (previousInput === null) {
    previousInput = inputValue;
  } else if (operator) {
    const result = calculate(previousInput, inputValue, operator);
    currentInput = `${parseFloat(result.toFixed(10))}`;
    previousInput = result;
  }

  waitingForSecondNumber = true;
  operator = nextOperator;
}

// Математика
function calculate(first, second, op) {
  switch (op) {
    case 'add': return first + second;
    case 'subtract': return first - second;
    case 'multiply': return first * second;
    case 'divide': return second !== 0 ? first / second : NaN;
    default: return second;
  }
}

// Сброс (кнопка C)
function clearAll() {
  currentInput = '0';
  previousInput = null;
  operator = null;
  waitingForSecondNumber = false;
}

// Обработчики кнопок
document.querySelector('.buttons').addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;

  if (btn.classList.contains('digit') || btn.classList.contains('decimal')) {
    inputDigit(btn.dataset.value);
  }

  if (btn.classList.contains('operator')) {
    handleOperator(btn.dataset.action);
  }

  if (btn.id === 'equals') {
    if (operator && !waitingForSecondNumber) {
      const inputValue = parseFloat(currentInput);
      const result = calculate(previousInput, inputValue, operator);
      currentInput = `${parseFloat(result.toFixed(10))}`;
      previousInput = result;
      operator = null;
      waitingForSecondNumber = false;
    } else if (operator && waitingForSecondNumber) {
      // Если нажали равно без ввода второго числа, повторить последнюю операцию
      const result = calculate(previousInput, parseFloat(currentInput), operator);
      currentInput = `${parseFloat(result.toFixed(10))}`;
      previousInput = result;
    }
  }

  if (btn.id === 'clear') {
    clearAll();
  }

  updateDisplay();
});

// Поддержка клавиатуры
window.addEventListener('keydown', (e) => {
  const key = e.key;
  if (key >= '0' && key <= '9') {
    e.preventDefault();
    inputDigit(key);
  } else if (key === '.') {
    e.preventDefault();
    inputDigit('.');
  } else if (key === '+' || key === '-') {
    e.preventDefault();
    handleOperator(key === '+' ? 'add' : 'subtract');
  } else if (key === '*') {
    e.preventDefault();
    handleOperator('multiply');
  } else if (key === '/') {
    e.preventDefault();
    handleOperator('divide');
  } else if (key === 'Enter' || key === '=') {
    e.preventDefault();
    document.getElementById('equals').click();
  } else if (key === 'Escape' || key === 'c' || key === 'C') {
    e.preventDefault();
    clearAll();
  } else if (key === 'Backspace') {
    e.preventDefault();
    if (currentInput.length === 1 || (currentInput.length === 2 && currentInput.startsWith('-'))) {
      currentInput = '0';
    } else {
      currentInput = currentInput.slice(0, -1);
    }
  }
  updateDisplay();
});

// Регистрация Service Worker для PWA
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js')
      .then(reg => console.log('SW registered', reg))
      .catch(err => console.log('SW failed', err));
  });
}

// Инициализация
updateDisplay();