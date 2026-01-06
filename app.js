// Função para aplicar máscara de valor R$
function maskMoneyInput(input) {
  input.addEventListener('input', function (e) {
    let value = input.value.replace(/\D/g, '');
    if (value.length === 0) {
      input.value = '';
      return;
    }
    // Remove zeros à esquerda
    value = value.replace(/^0+/, '');
    if (value.length === 0) {
      input.value = '';
      return;
    }
    // Garante pelo menos 3 dígitos para o formato 0,00
    if (value.length === 1) value = '0' + value;
    if (value.length === 2) value = '0' + value;
    let intPart = value.slice(0, -2);
    let decimalPart = value.slice(-2);
    intPart = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    input.value = intPart + ',' + decimalPart;
  });
  input.addEventListener('blur', function () {
    let value = input.value.replace(/\D/g, '');
    if (value.length === 0) {
      input.value = '';
      return;
    }
    // Remove zeros à esquerda
    value = value.replace(/^0+/, '');
    if (value.length === 0) {
      input.value = '';
      return;
    }
    if (value.length === 1) value = '0' + value;
    if (value.length === 2) value = '0' + value;
    let intPart = value.slice(0, -2);
    let decimalPart = value.slice(-2);
    intPart = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    input.value = intPart + ',' + decimalPart;
  });
}
const tpvInput = document.getElementById('tpv');
const tpvError = document.getElementById('tpv-error');
const avgRateInput = document.getElementById('avg-rate');
const avgRateError = document.getElementById('avg-rate-error');
const calcBtn = document.getElementById('calc-btn');
const resultsCard = document.getElementById('results-card');
const resultList = document.getElementById('result-list');
const total1mEl = document.getElementById('total-1m');
const total6mEl = document.getElementById('total-6m');
const total12mEl = document.getElementById('total-12m');
const blendedEl = document.getElementById('blended');
const targetInput = document.getElementById('target');
const targetError = document.getElementById('target-error');
const targetAvgRateInput = document.getElementById('target-avg-rate');
const targetAvgRateError = document.getElementById('target-avg-rate-error');
const targetBtn = document.getElementById('target-btn');
const targetResult = document.getElementById('target-result');
// Validação para média de comissão do card meta de renda
const validateTargetAvgRate = (showErrors = false) => {
  const raw = (targetAvgRateInput && targetAvgRateInput.value) ? targetAvgRateInput.value.trim() : '';
  if (!raw) {
    if (showErrors) {
      targetAvgRateError.textContent = 'Informe a média de comissão.';
    } else {
      targetAvgRateError.textContent = '';
    }
    return { valid: false, value: 0 };
  }
  const value = parseNumber(raw);
  if (Number.isNaN(value) || value <= 0) {
    if (showErrors) {
      targetAvgRateError.textContent = 'Informe uma taxa válida maior que zero.';
    }
    return { valid: false, value: 0 };
  }
  targetAvgRateError.textContent = '';
  return { valid: true, value };
};

const moneyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});
const percentFormatter = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

let tpvTouched = false;
let targetTouched = false;

const parseNumber = (rawValue) => {
  if (!rawValue) return NaN;
  const cleaned = rawValue.trim().replace(/\s/g, '').replace(/[^\d.,-]/g, '');
  if (!cleaned || cleaned === '-' || cleaned === '.' || cleaned === ',') {
    return NaN;
  }
  const hasComma = cleaned.includes(',');
  const hasDot = cleaned.includes('.');
  let normalized = cleaned;
  if (hasComma && hasDot) {
    normalized = cleaned.replace(/\./g, '').replace(',', '.');
  } else if (hasComma) {
    normalized = cleaned.replace(',', '.');
  }
  normalized = normalized.replace(/(?!^)-/g, '');
  return Number(normalized);
};

const formatMoney = (value) => moneyFormatter.format(value);
const formatPercentDecimal = (value) => `${percentFormatter.format(value * 100)}%`;

const validateTpv = () => {
  const raw = tpvInput.value.trim();
  if (!raw) {
    if (tpvTouched) {
      tpvError.textContent = 'Informe um TPV mensal maior que zero.';
    } else {
      tpvError.textContent = '';
    }
    return { valid: false, value: 0 };
  }
  const value = parseNumber(raw);
  if (Number.isNaN(value) || value <= 0) {
    tpvError.textContent = 'Informe um TPV mensal maior que zero.';
    return { valid: false, value: 0 };
  }
  tpvError.textContent = '';
  return { valid: true, value };
};

const validateAvgRate = (showErrors = false) => {
  const raw = (avgRateInput && avgRateInput.value) ? avgRateInput.value.trim() : '';
  if (!raw) {
    if (showErrors) {
      avgRateError.textContent = 'Informe a média de comissão.';
    } else {
      avgRateError.textContent = '';
    }
    return { valid: false, value: 0 };
  }
  const value = parseNumber(raw);
  if (Number.isNaN(value) || value <= 0) {
    if (showErrors) {
      avgRateError.textContent = 'Informe uma taxa válida maior que zero.';
    }
    return { valid: false, value: 0 };
  }
  avgRateError.textContent = '';
  return { valid: true, value };
};

const validateTarget = (showErrors) => {
  const raw = targetInput.value.trim();
  if (!raw) {
    if (showErrors) {
      targetError.textContent = '';
    }
    return { valid: false, value: 0 };
  }
  const value = parseNumber(raw);
  if (Number.isNaN(value) || value <= 0) {
    if (showErrors) {
      targetError.textContent = 'Informe uma meta maior que zero.';
    }
    return { valid: false, value: 0 };
  }
  targetError.textContent = '';
  return { valid: true, value };
};

const updateUI = () => {
  const { valid: tpvValid } = validateTpv();
  const { valid: avgValid } = validateAvgRate();

  if (!tpvValid || !avgValid) {
    calcBtn.disabled = true;
    resultsCard.classList.add('is-hidden');
    resultsCard.classList.remove('is-visible');
  } else {
    calcBtn.disabled = false;
  }

  const targetState = validateTarget(targetTouched);
  const targetAvgRateState = validateTargetAvgRate(targetTouched);
  targetBtn.disabled = !(targetState.valid && targetAvgRateState.valid);
  if (!targetState.valid || !targetAvgRateState.valid) {
    targetResult.textContent = '';
  }
};

const handleCalculate = () => {
  const tpvState = validateTpv();
  const avgState = validateAvgRate(true);
  if (!tpvState.valid || !avgState.valid) {
    return;
  }

  const tpv = tpvState.value;
  const avgRatePercent = avgState.value; // e.g. 2.5 means 2.5%
  const avgRateDecimal = avgRatePercent / 100;

  const revenueTotal = tpv * avgRateDecimal;
  resultList.innerHTML = '';
  const row = document.createElement('div');
  row.className = 'result-row';
  row.innerHTML = `<span>Receita estimada:</span>&nbsp<strong>${formatMoney(revenueTotal)}</strong>`;
  resultList.appendChild(row);

  total1mEl.textContent = formatMoney(revenueTotal);
  total6mEl.textContent = formatMoney(revenueTotal * 6);
  total12mEl.textContent = formatMoney(revenueTotal * 12);
  blendedEl.textContent = formatPercentDecimal(avgRateDecimal);

  resultsCard.classList.remove('is-hidden');
  resultsCard.classList.add('is-visible');
};

const handleTarget = () => {
  const targetState = validateTarget(true);
  const targetAvgRateState = validateTargetAvgRate(true);
  if (!targetState.valid) {
    targetResult.textContent = '';
    return;
  }
  if (!targetAvgRateState.valid) {
    targetResult.textContent = 'Informe a média de comissão válida para calcular o TPV necessário.';
    return;
  }

  const avgRateDecimal = targetAvgRateState.value / 100;
  if (avgRateDecimal <= 0) {
    targetResult.textContent = 'A taxa média deve ser maior que zero para calcular o TPV necessário.';
    return;
  }

  const requiredTpv = targetState.value / avgRateDecimal;
  targetResult.textContent = `Com taxa média de ${formatPercentDecimal(avgRateDecimal)}, o TPV necessário é ${formatMoney(requiredTpv)}.`;
};

const handleInputFocus = (event) => {
  if (event.target === tpvInput) {
    tpvTouched = true;
  }
  if (event.target === targetInput) {
    targetTouched = true;
  }
};


[tpvInput, targetInput, avgRateInput, targetAvgRateInput].forEach((input) => {
  if (!input) return;
  input.addEventListener('focus', handleInputFocus);
});



tpvInput.addEventListener('input', () => {
  tpvTouched = true;
  updateUI();
});
maskMoneyInput(tpvInput);

if (avgRateInput) {
  avgRateInput.addEventListener('input', updateUI);
}


targetInput.addEventListener('input', () => {
  targetTouched = true;
  updateUI();
});
maskMoneyInput(targetInput);

if (targetAvgRateInput) {
  targetAvgRateInput.addEventListener('input', updateUI);
}

calcBtn.addEventListener('click', handleCalculate);
targetBtn.addEventListener('click', handleTarget);

updateUI();
