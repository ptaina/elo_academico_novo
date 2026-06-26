import { isValidCPF, isValidEmail, isNotEmpty, isValidISSN } from '../../src/utils/validators';

// CNPJ não é utilizado no sistema Elo Acadêmico — não há entidades com CNPJ

describe('Validators — testes unitários', () => {

  describe('isValidCPF', () => {

    it('deve retornar true para um CPF válido', () => {
      expect(isValidCPF('529.982.247-25')).toBe(true);
    });

    it('deve retornar true para CPF válido sem máscara', () => {
      expect(isValidCPF('52998224725')).toBe(true);
    });

    it('deve retornar false para CPF com todos os dígitos iguais', () => {
      expect(isValidCPF('111.111.111-11')).toBe(false);
    });

    it('deve retornar false para CPF com dígito verificador errado', () => {
      expect(isValidCPF('123.456.789-00')).toBe(false);
    });

    it('deve retornar false para CPF com menos de 11 dígitos', () => {
      expect(isValidCPF('123.456.789')).toBe(false);
    });
  });

  describe('isValidEmail', () => {

    it('deve retornar true para e-mail válido', () => {
      expect(isValidEmail('taina@email.com')).toBe(true);
    });

    it('deve retornar false para e-mail sem @', () => {
      expect(isValidEmail('tainaemail.com')).toBe(false);
    });

    it('deve retornar false para e-mail sem domínio', () => {
      expect(isValidEmail('taina@')).toBe(false);
    });

    it('deve retornar false para e-mail com espaço', () => {
      expect(isValidEmail('taina @email.com')).toBe(false);
    });
  });

  describe('isNotEmpty', () => {

    it('deve retornar true para string com conteúdo', () => {
      expect(isNotEmpty('Maria Silva')).toBe(true);
    });

    it('deve retornar false para string vazia', () => {
      expect(isNotEmpty('')).toBe(false);
    });

    it('deve retornar false para string só com espaços', () => {
      expect(isNotEmpty('   ')).toBe(false);
    });
  });

  describe('isValidISSN', () => {

    it('deve retornar true para ISSN válido', () => {
      expect(isValidISSN('0378-5955')).toBe(true);
    });

    it('deve retornar true para ISSN válido com dígito verificador X', () => {
      expect(isValidISSN('2434-561X')).toBe(true);
    });

    it('deve retornar true para ISSN válido em minúsculo', () => {
      expect(isValidISSN('2434-561x')).toBe(true);
    });

    it('deve retornar true para ISSN de revista brasileira válida', () => {
      expect(isValidISSN('1678-0817')).toBe(true);
    });

    it('deve retornar false para ISSN com dígito verificador errado', () => {
      expect(isValidISSN('1234-5678')).toBe(false);
    });

    it('deve retornar false para ISSN sem hífen', () => {
      expect(isValidISSN('12345678')).toBe(false);
    });

    it('deve retornar false para ISSN com menos dígitos', () => {
      expect(isValidISSN('123-5678')).toBe(false);
    });

    it('deve retornar false para ISSN com letras no lugar errado', () => {
      expect(isValidISSN('ABCD-5678')).toBe(false);
    });
  });
});