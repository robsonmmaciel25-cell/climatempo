const apiKey = 'cfdea6bb9ca34a66f9d3adddb45b47fc'; 


document.getElementById('cep').addEventListener('blur', async () => {
  const cep = document.getElementById('cep').value.replace(/\D/g,'');
  if (cep.length !== 8) return;

  try {
    const res = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
    const data = await res.json();
    if (data.erro) return alert('CEP não encontrado');

    document.getElementById('logradouro').value = data.logradouro;
    document.getElementById('bairro').value = data.bairro;
    document.getElementById('cidade').value = data.localidade;
    document.getElementById('estado').value = data.uf;
  } catch (err) {
    alert('Erro ao consultar CEP');
  }
});


document.getElementById('clienteForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const cliente = {
    nome: document.getElementById('nome').value,
    email: document.getElementById('email').value,
    telefone: document.getElementById('telefone').value,
    cep: document.getElementById('cep').value,
    logradouro: document.getElementById('logradouro').value,
    bairro: document.getElementById('bairro').value,
    cidade: document.getElementById('cidade').value,
    estado: document.getElementById('estado').value
  };

  let clientes = JSON.parse(localStorage.getItem('clientes')) || [];
  clientes.push(cliente);
  localStorage.setItem('clientes', JSON.stringify(clientes));

  alert('Cliente cadastrado!');
  document.getElementById('clienteForm').reset();
  mostrarClientes();
});


async function buscarClima(cidade) {
  try {
    const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${cidade}&units=metric&appid=${apiKey}&lang=pt_br`);
    const data = await res.json();
    if (data.cod !== 200) return { temp: 'N/A', hora: '-', corClasse: '' };

    const temp = data.main.temp.toFixed(1);
    let corClasse = 'temp-green';
    if (temp < 15) corClasse = 'temp-blue';
    else if (temp > 30) corClasse = 'temp-red';

    const timezone = data.timezone;
    const utc = new Date().getTime() + new Date().getTimezoneOffset()*60000;
    const localDate = new Date(utc + timezone*1000);
    const hora = localDate.toLocaleTimeString();

    return { temp, hora, corClasse };
  } catch (err) {
    return { temp: 'N/A', hora: '-', corClasse: '' };
  }
}


async function mostrarClientes() {
  const clientes = JSON.parse(localStorage.getItem('clientes')) || [];
  const tbody = document.getElementById('clientesTable');
  tbody.innerHTML = '';

  const promessasClima = clientes.map(cliente => buscarClima(cliente.cidade));
  const resultadosClima = await Promise.all(promessasClima);

  clientes.forEach((cliente, i) => {
    const clima = resultadosClima[i];
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${cliente.nome}</td>
      <td>${cliente.email}</td>
      <td>${cliente.telefone}</td>
      <td>${cliente.cidade}</td>
      <td>${cliente.estado}</td>
      <td class="${clima.corClasse}">${clima.temp}°C</td>
      <td>${clima.hora}</td>
      <td><button class="remover" onclick="removerCliente(${i})">Remover</button></td>
    `;
    tbody.appendChild(tr);
  });
}


function removerCliente(index) {
  let clientes = JSON.parse(localStorage.getItem('clientes')) || [];
  clientes.splice(index, 1);
  localStorage.setItem('clientes', JSON.stringify(clientes));
  mostrarClientes();
}


mostrarClientes();