// bot.js — TarjaPretaBot (estoque automático) + KeepAlive (Replit/UptimeRobot)

const { Client, GatewayIntentBits } = require("discord.js");
const fs = require("fs");
const http = require("http");

// ===== CONFIG (via Environment Variables) =====
const TOKEN = process.env.TOKEN;           // token do bot
const CHANNEL_ID = process.env.CHANNEL_ID; // id do canal de estoque/registros
const PORT = process.env.PORT || 3000;

// ===== KEEP ALIVE (para UptimeRobot pingar e o Replit não “dormir”) =====
http
  .createServer((req, res) => {
    res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("TarjaPretaBot online ✅");
  })
  .listen(PORT, () => console.log("KeepAlive HTTP on port", PORT));

// ===== DISCORD CLIENT =====
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

// ===== FUNÇÕES =====
function pegarNumero(texto, nome) {
  // Aceita: "Munição: 123" ou "Municao: 123" (sem acento)
  const safeName = nome.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const r = new RegExp(`${safeName}:\\s*(\\d+)`, "i");
  const m = texto.match(r);
  return m ? Number(m[1]) : 0;
}

async function atualizarEstoque() {
  if (!CHANNEL_ID) throw new Error("CHANNEL_ID não definido (Environment Variable).");

  const canal = await client.channels.fetch(CHANNEL_ID);

  // Busca até 100 mensagens mais recentes (ajuste se precisar)
  const mensagens = await canal.messages.fetch({ limit: 100 });

  const estoque = {
    municao: 0,
    capsulas: 0,
    polvora: 0,
    cobre: 0,
    chumbo: 0,
    pacotes: 0,
  };

  mensagens.forEach((msg) => {
    const t = msg.content || "";

    // Você pode adaptar estes nomes para bater com o texto do seu webhook
    estoque.municao += pegarNumero(t, "Munição");
    estoque.municao += pegarNumero(t, "Municao");

    estoque.capsulas += pegarNumero(t, "Cápsulas");
    estoque.capsulas += pegarNumero(t, "Capsulas");

    estoque.polvora += pegarNumero(t, "Pólvora");
    estoque.polvora += pegarNumero(t, "Polvora");

    estoque.cobre += pegarNumero(t, "Cobre");
    estoque.chumbo += pegarNumero(t, "Chumbo");
    estoque.pacotes += pegarNumero(t, "Pacotes");
  });

  fs.writeFileSync("estoque.json", JSON.stringify(estoque, null, 2), "utf-8");
  console.log("Estoque atualizado!", estoque);
}

// ===== EVENTOS =====
client.once("ready", async () => {
  console.log(`Bot Online! Logado como ${client.user.tag}`);

  try {
    await atualizarEstoque();
  } catch (e) {
    console.error("Falha ao atualizar estoque:", e);
  }

  // Atualiza a cada 60s
  setInterval(async () => {
    try {
      await atualizarEstoque();
    } catch (e) {
      console.error("Falha ao atualizar estoque:", e);
    }
  }, 60_000);
});

// ===== START =====
if (!TOKEN) {
  console.error("TOKEN não definido (Environment Variable).");
} else {
  client.login(TOKEN);
}