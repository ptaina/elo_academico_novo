

// Valida formato e dígitos verificadores do CPF
export function isValidCPF(cpf: string): boolean {

  const cleaned = cpf.replace(/[^\d]/g, '');

  if (cleaned.length !== 11 || /^(\d)\1+$/.test(cleaned)) return false;

 
  let sum = 0;
  for (let i = 0; i < 9; i++) sum += parseInt(cleaned[i]) * (10 - i);
  let remainder = (sum * 10) % 11;
  if (remainder === 10 || remainder === 11) remainder = 0;
  if (remainder !== parseInt(cleaned[9])) return false;

 
  sum = 0;
  for (let i = 0; i < 10; i++) sum += parseInt(cleaned[i]) * (11 - i);
  remainder = (sum * 10) % 11;
  if (remainder === 10 || remainder === 11) remainder = 0;
  if (remainder !== parseInt(cleaned[10])) return false;

  return true;
}

// Valida formato e dígitos verificadores do CNPJ
export function isValidCNPJ(cnpj: string): boolean {
  const cleaned = cnpj.replace(/[^\d]/g, '');

  if (cleaned.length !== 14 || /^(\d)\1+$/.test(cleaned)) return false;

  const calcDigit = (str: string, weights: number[]): number => {
    const sum = str.split('').reduce((acc, num, i) => acc + parseInt(num) * weights[i], 0);
    const remainder = sum % 11;
    return remainder < 2 ? 0 : 11 - remainder;
  };

  const weights1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  const weights2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

  const digit1 = calcDigit(cleaned.slice(0, 12), weights1);
  const digit2 = calcDigit(cleaned.slice(0, 13), weights2);

  return digit1 === parseInt(cleaned[12]) && digit2 === parseInt(cleaned[13]);
}

// Valida formato de e-mail
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
}

// Valida se um campo está em branco
export function isNotEmpty(value: string): boolean {
  return value !== undefined && value !== null && value.trim().length > 0;
}

// Valida formato e dígito verificador do ISSN
export function isValidISSN(issn: string): boolean {
 
  const cleaned = issn.replace(/\s/g, '').toUpperCase();

 
  const issnRegex = /^\d{4}-\d{3}[\dX]$/;
  if (!issnRegex.test(cleaned)) return false;

  const digits = cleaned.replace('-', '');

  let sum = 0;
  for (let i = 0; i < 7; i++) {
    sum += parseInt(digits[i]) * (8 - i);
  }

  
  const remainder = sum % 11;
  const checkDigit = 11 - remainder;

  const lastChar = digits[7];

  // Caso especial: se checkDigit = 10, o dígito verificador deve ser X
  if (checkDigit === 10) return lastChar === 'X';

  // Caso especial: se checkDigit = 11, o dígito verificador deve ser 0
  if (checkDigit === 11) return lastChar === '0';

  return parseInt(lastChar) === checkDigit;
}