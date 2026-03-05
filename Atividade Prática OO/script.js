// ===============================
// CLASSE USUARIO
// ===============================

// Classe = molde para criar objetos do tipo Usuario
class Usuario {

  // Constructor é executado automaticamente quando usamos "new Usuario()"
  constructor(nome, idade, foto) {

    // Atributos do objeto
    this.nome = nome;           // Armazena o nome
    this.idade = idade;         // Armazena a idade
    this.foto = foto;           // Armazena a imagem em Base64

  }

  // Método interno da classe
  // Responsável por gerar o HTML do card do usuário
  gerarCard(index) {
    return `
      <div class="card">
        <img src="${this.foto}">
        <h3>${this.nome}</h3>
        <p>${this.idade} anos</p>

        <!-- Botão editar -->
        <button onclick="editarUsuario(${index})">Editar</button>

        <!-- Botão excluir -->
        <button onclick="excluirUsuario(${index})">Excluir</button>

      </div>
    `;
  }
}

// ===============================
// VARIÁVEIS GLOBAIS
// ===============================

// Array que armazenará todos os usuários cadastrados
let usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];

// Armazena a foto capturada temporariamente
let fotoAtual = "";

// Variável usada para saber se estamos editando
let editandoId = null;


// ===============================
// CÂMERA (API getUserMedia)
// ===============================

// Função que ativa a câmera do usuário
function ativarCamera() {

  navigator.mediaDevices.getUserMedia({ video: true })

    .then(stream => {
      document.getElementById("video").srcObject = stream;
    })

    .catch(() => {
      alert("Permissão de câmera negada.");
    });
}


// Função que captura uma foto do vídeo
function capturarFoto() {

  let video = document.getElementById("video");
  let canvas = document.getElementById("canvas");
  let context = canvas.getContext("2d");

  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  context.drawImage(video, 0, 0);

  fotoAtual = canvas.toDataURL("image/png");

  let dragArea = document.getElementById("dragArea");
  dragArea.innerHTML = `<img src="${fotoAtual}" width="100">`;
}



// ===============================
// CADASTRO
// ===============================

// Função chamada ao clicar em "Cadastrar"
function cadastrar() {

  let nome = document.getElementById("nome").value.trim();
  let idade = document.getElementById("idade").value;

  let erroNome = document.getElementById("erroNome");
  let erroIdade = document.getElementById("erroIdade");

  // limpa erros antigos
  erroNome.innerText = "";
  erroIdade.innerText = "";

  let valido = true;

  // ===============================
  // VALIDAÇÃO NOME
  // ===============================

  if(nome.length < 3){
    erroNome.innerText = "❌ O nome precisa ter pelo menos 3 caracteres";
    valido = false;
  }

  // ===============================
  // VALIDAÇÃO IDADE
  // ===============================

  if(idade <= 0){
    erroIdade.innerText = "❌ A idade precisa ser maior que 0";
    valido = false;
  }

  // ===============================
  // VERIFICAR NOME DUPLICADO
  // ===============================

  let nomeExiste = usuarios.some(u => 
    u.nome.toLowerCase() === nome.toLowerCase()
  );

  if(nomeExiste && editandoId === null){
    erroNome.innerText = "❌ Este nome já está cadastrado";
    valido = false;
  }

  // ===============================
  // FOTO OBRIGATÓRIA
  // ===============================

  if(!fotoAtual){
    erroNome.innerText = "❌ Capture uma foto antes de cadastrar";
    valido = false;
  }

  // se algo estiver errado, para aqui
  if(!valido){
    return;
  }

  // ===============================
  // SE PASSAR NAS VALIDAÇÕES
  // ===============================

  if(editandoId !== null){

    usuarios = usuarios.map((u,index)=>{
      if(index === editandoId){
        return new Usuario(nome, idade, fotoAtual);
      }
      return u;
    });

    editandoId = null;

  }else{

    let usuario = new Usuario(
      nome,
      idade,
      fotoAtual
    );

    usuarios.push(usuario);

  }

  localStorage.setItem("usuarios", JSON.stringify(usuarios));

  atualizarLista();

  // limpa campos
  document.getElementById("nome").value="";
  document.getElementById("idade").value="";
  fotoAtual="";

  document.getElementById("dragArea").innerHTML="Arraste a foto capturada aqui";
}



// ===============================
// ATUALIZAR LISTA DE USUÁRIOS
// ===============================

function atualizarLista(){

  let lista = document.getElementById("listaUsuarios");

  lista.innerHTML="";

  usuarios.forEach((u,index)=>{

    lista.innerHTML += u.gerarCard(index);

  });

  atualizarContador();
  atualizarEstatisticas();
}



// ===============================
// ORDENAR POR IDADE
// ===============================

function ordenarIdade(){

  usuarios.sort((a,b)=> a.idade - b.idade);

  atualizarLista();

}



// ===============================
// EXCLUIR USUÁRIO
// ===============================

function excluirUsuario(index){

  usuarios.splice(index,1);

  localStorage.setItem("usuarios", JSON.stringify(usuarios));

  atualizarLista();

}



// ===============================
// EDITAR USUÁRIO
// ===============================

function editarUsuario(index){

  let usuario = usuarios[index];

  document.getElementById("nome").value = usuario.nome;
  document.getElementById("idade").value = usuario.idade;

  fotoAtual = usuario.foto;

  document.getElementById("dragArea").innerHTML = `<img src="${fotoAtual}" width="100">`;

  editandoId = index;

}



// ===============================
// BUSCAR POR BOTÃO
// ===============================

function buscarNome(){

  let valor = document.getElementById("buscaNome").value.toLowerCase();

  let resultado = usuarios.filter(u =>
    u.nome.toLowerCase().includes(valor)
  );

  mostrarResultado(resultado);

}



// ===============================
// MOSTRAR RESULTADO DE BUSCA
// ===============================

function mostrarResultado(listaUsuarios){

  let lista = document.getElementById("listaUsuarios");

  lista.innerHTML="";

  listaUsuarios.forEach((u,index)=>{

    lista.innerHTML += u.gerarCard(index);

  });

}



// ===============================
// CONTADOR DE USUÁRIOS
// ===============================

function atualizarContador(){

  document.getElementById("totalUsuarios").innerText =
  "Total de usuários: " + usuarios.length;

}



// ===============================
// LIMPAR TODOS
// ===============================

function limparTodos(){

  if(confirm("Tem certeza que deseja apagar todos?")){

    usuarios = [];

    localStorage.removeItem("usuarios");

    atualizarLista();

  }

}



// ===============================
// TEMA DARK / LIGHT
// ===============================

function alternarTema(){

  document.body.classList.toggle("dark");

  let temaAtual = document.body.classList.contains("dark");

  localStorage.setItem("tema", temaAtual);

}



// ===============================
// CARREGAR CONFIGURAÇÕES
// ===============================

window.onload = function(){

  atualizarLista();

  // ===============================
  // FILTRO AUTOMÁTICO
  // ===============================

  document.getElementById("filtroNome").addEventListener("input", function(){

    let valor = this.value.toLowerCase();

    let filtrados = usuarios.filter(u => 
      u.nome.toLowerCase().includes(valor)
    );

    mostrarResultado(filtrados);

  });

  // ===============================
  // CARREGAR TEMA SALVO
  // ===============================

  let temaSalvo = localStorage.getItem("tema");

  if(temaSalvo === "true"){
    document.body.classList.add("dark");
  }

};

// ===============================
// ESTATÍSTICAS EM TEMPO REAL
// ===============================

function atualizarEstatisticas(){

  if(usuarios.length === 0){

    document.getElementById("totalUsuarios").innerText = "Total usuários: 0";
    document.getElementById("mediaIdade").innerText = "Média de idade: 0";
    document.getElementById("maiorIdade").innerText = "Maior idade: 0";
    document.getElementById("menorIdade").innerText = "Menor idade: 0";

    return;
  }

  // Total
  let total = usuarios.length;

  // Média usando reduce()
  let soma = usuarios.reduce((acc, u) => acc + Number(u.idade), 0);
  let media = (soma / total).toFixed(1);

  // Array só com idades
  let idades = usuarios.map(u => Number(u.idade));

  // Maior idade
  let maior = Math.max(...idades);

  // Menor idade
  let menor = Math.min(...idades);

  // Mostrar no HTML
  document.getElementById("totalUsuarios").innerText = "Total usuários: " + total;
  document.getElementById("mediaIdade").innerText = "Média de idade: " + media;
  document.getElementById("maiorIdade").innerText = "Maior idade: " + maior;
  document.getElementById("menorIdade").innerText = "Menor idade: " + menor;

}
  // Função acionada ao clicar no botão do Card
function alternarFavorito(idDoUsuario) {
    // Procuramos na lista o usuário que tem o mesmo ID que o botão enviou
    const usuarioEncontrado = usuarios.find(usuario => usuario.id === idDoUsuario);
    
    if (usuarioEncontrado) {
        // Inverte o valor (se era false vira true, se era true vira false)
        usuarioEncontrado.favorito = !usuarioEncontrado.favorito; 
        
        // Decide como atualizar a tela
        if (mostrandoFavoritos) {
            // Se o filtro estiver ligado, mostramos a lista filtrada novamente
            // para que, se ele foi desfavoritado, suma da tela.
            const listaApenasFavoritos = usuarios.filter(usuario => usuario.favorito === true);
            atualizarTela(listaApenasFavoritos);
        } else {
            // Se não, só atualiza a tela normalmente para mudar a cor do botão
            atualizarTela(); 
        }
    }
}


function filtrarFavoritos() {
    const btnFiltro = document.getElementById('btnFiltroFavoritos');
        mostrandoFavoritos = !mostrandoFavoritos; 

    if (mostrandoFavoritos) {
      
        btnFiltro.innerText = 'Mostrar Todos';
        btnFiltro.style.backgroundColor = '#e74a3b'; 
        
        
        const listaApenasFavoritos = usuarios.filter(usuario => usuario.favorito === true);
        atualizarTela(listaApenasFavoritos);
    } else {
        
        btnFiltro.innerText = '⭐ Mostrar Apenas Favoritos';
        btnFiltro.style.backgroundColor = '#f6c23e'; 
        

        atualizarTela(usuarios);
    }
}