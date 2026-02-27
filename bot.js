const { Client, GatewayIntentBits } = require('discord.js');
const fs = require('fs');

const client = new Client({
 intents:[
  GatewayIntentBits.Guilds,
  GatewayIntentBits.GuildMessages,
  GatewayIntentBits.MessageContent
 ]
});

const TOKEN = process.env.TOKEN;
const CHANNEL_ID = process.env.CHANNEL_ID;

client.once('ready', () => {
 console.log("Bot Online!");
 atualizarEstoque();
 setInterval(atualizarEstoque, 60000);
});

async function atualizarEstoque(){

 const canal = await client.channels.fetch(CHANNEL_ID);
 const mensagens = await canal.messages.fetch({limit:100});

 let estoque={
  municao:0,
  capsulas:0,
  polvora:0,
  cobre:0,
  chumbo:0,
  pacotes:0
 };

 mensagens.forEach(msg=>{
  let t = msg.content;

  estoque.municao += pegarNumero(t,"Munição");
  estoque.capsulas += pegarNumero(t,"Cápsulas");
  estoque.polvora += pegarNumero(t,"Pólvora");
  estoque.cobre += pegarNumero(t,"Cobre");
  estoque.chumbo += pegarNumero(t,"Chumbo");
  estoque.pacotes += pegarNumero(t,"Pacotes");
 });

 fs.writeFileSync("estoque.json",JSON.stringify(estoque,null,2));
 console.log("Estoque atualizado!");
}

function pegarNumero(texto,nome){
 let r = new RegExp(nome + ": (\\d+)");
 let m = texto.match(r);
 return m ? Number(m[1]) : 0;
}

client.login(TOKEN);