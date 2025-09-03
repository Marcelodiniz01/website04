
'''Este script contém a lógica para gerar senhas seguras em Python, usando a biblioteca `secrets` para garantir a aleatoriedade criptográfica. Ele servirá como referência para a implementação em JavaScript.'''

import secrets
import string

def generate_password(length, uppercase, lowercase, numbers, symbols, exclude_ambiguous):
    '''Gera uma senha segura com base nos critérios fornecidos.'''
    
    alphabet = ""
    if uppercase:
        alphabet += string.ascii_uppercase
    if lowercase:
        alphabet += string.ascii_lowercase
    if numbers:
        alphabet += string.digits
    if symbols:
        alphabet += string.punctuation

    if exclude_ambiguous:
        ambiguous_chars = "lI1oO0"
        alphabet = "".join(c for c in alphabet if c not in ambiguous_chars)

    if not alphabet:
        return "Erro: Pelo menos um tipo de caractere deve ser selecionado."

    password = "".join(secrets.choice(alphabet) for i in range(length))
    return password

def check_password_strength(password):
    '''Verifica a força de uma senha e retorna uma classificação.'''
    
    length = len(password)
    has_uppercase = any(c.isupper() for c in password)
    has_lowercase = any(c.islower() for c in password)
    has_numbers = any(c.isdigit() for c in password)
    has_symbols = any(c in string.punctuation for c in password)

    score = 0
    if length >= 8:
        score += 1
    if length >= 12:
        score += 1
    if has_uppercase:
        score += 1
    if has_lowercase:
        score += 1
    if has_numbers:
        score += 1
    if has_symbols:
        score += 1

    if score <= 2:
        return "Fraca"
    elif score <= 4:
        return "Média"
    else:
        return "Forte"

if __name__ == "__main__":
    password_length = 16
    include_uppercase = True
    include_lowercase = True
    include_numbers = True
    include_symbols = True
    exclude_ambiguous_chars = True

    new_password = generate_password(
        password_length, 
        include_uppercase, 
        include_lowercase, 
        include_numbers, 
        include_symbols, 
        exclude_ambiguous_chars
    )

    strength = check_password_strength(new_password)

    print(f"Senha Gerada: {new_password}")
    print(f"Força da Senha: {strength}")





if __name__ == "__main__":
    print("\n--- Testes de Validação e Força ---")

    password_test1 = generate_password(10, False, True, False, False, False)
    print(f"Teste 1 (apenas minúsculas): {password_test1} - Força: {check_password_strength(password_test1)}")

    password_test2 = generate_password(8, True, True, True, True, False)
    print(f"Teste 2 (8 chars, todos os tipos): {password_test2} - Força: {check_password_strength(password_test2)}")

    password_test3 = generate_password(32, True, True, True, True, True)
    print(f"Teste 3 (32 chars, complexa, sem ambíguos): {password_test3} - Força: {check_password_strength(password_test3)}")

    password_test4 = generate_password(4, True, True, True, True, False)
    print(f"Teste 4 (4 chars): {password_test4} - Força: {check_password_strength(password_test4)}")

    password_test5 = generate_password(10, False, False, False, False, False)
    print(f"Teste 5 (nenhum tipo): {password_test5}")


