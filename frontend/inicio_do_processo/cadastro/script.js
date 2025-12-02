document.getElementById('register-form').addEventListener('submit', function(e) {
  e.preventDefault();

  // Simples validação de senha
  const inputs = document.querySelectorAll('#register-form input');
  const senha = inputs[2].value;
  const confirmarSenha = inputs[3].value;

  if (senha !== confirmarSenha) {
    alert('As senhas não coincidem!');
    return;
  }

  alert('Cadastro realizado com sucesso!');
});
