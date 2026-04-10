const express = require("express");
const axios   = require("axios");
const fs      = require("fs");
const path    = require("path");

require("dotenv").config();

const app = express();
const DB_PATH = path.join(__dirname, "db.json");

// ─── Banco de dados simples em JSON ──────────────────────────────────────────
function loadDB() {
  if (!fs.existsSync(DB_PATH)) fs.writeFileSync(DB_PATH, JSON.stringify({}));
  return JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
}

function saveDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

// ─── Callback do OAuth2 ───────────────────────────────────────────────────────
app.get("/callback", async (req, res) => {
  const code = req.query.code;
  const lang = req.query.state; // passamos o idioma no state da URL

  if (!code) return res.send("❌ Código de autorização não encontrado.");

  try {
    // 1. Troca o code pelo access_token
    const tokenRes = await axios.post(
      "https://discord.com/api/oauth2/token",
      new URLSearchParams({
        client_id:     process.env.CLIENT_ID,
        client_secret: process.env.CLIENT_SECRET,
        grant_type:    "authorization_code",
        code,
        redirect_uri:  process.env.REDIRECT_URI,
      }),
      { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
    );

    const { access_token, refresh_token, token_type } = tokenRes.data;

    // 2. Busca os dados do usuário
    const userRes = await axios.get("https://discord.com/api/users/@me", {
      headers: { Authorization: `${token_type} ${access_token}` },
    });

    const user = userRes.data;

    // 3. Salva no banco de dados
    const db = loadDB();
    db[user.id] = {
      id:            user.id,
      username:      user.username,
      lang:          lang ?? "unknown",
      access_token,
      refresh_token,
      verified_at:   new Date().toISOString(),
    };
    saveDB(db);

    console.log(`[BACKUP] Usuário salvo: ${user.username} (${user.id}) - idioma: ${lang}`);

    // 4. Adiciona o usuário ao servidor via guilds.join
    await axios.put(
      `https://discord.com/api/guilds/${process.env.GUILD_ID}/members/${user.id}`,
      { access_token },
      {
        headers: {
          Authorization: `Bot ${process.env.DISCORD_TOKEN}`,
          "Content-Type": "application/json",
        },
      }
    );

    // 5. Página de sucesso
    res.send(`
      <!DOCTYPE html>
      <html lang="pt">
      <head>
        <meta charset="UTF-8"/>
        <title>Verificado!</title>
        <style>
          body { background: #1a1a2e; color: #fff; font-family: sans-serif;
                 display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; }
          .card { background: #16213e; padding: 40px; border-radius: 16px; text-align: center; max-width: 400px; }
          h1 { color: #e94560; }
          a { color: #e94560; text-decoration: none; font-weight: bold; }
        </style>
      </head>
      <body>
        <div class="card">
          <h1>✅ Verificado!</h1>
          <p>Sua conta foi salva no backup com sucesso.</p>
          <p>Pode fechar essa página e voltar ao Discord.</p>
          <br/>
          <a href="${process.env.INVITE_LINK}">→ Voltar ao servidor</a>
        </div>
      </body>
      </html>
    `);
  } catch (err) {
    console.error("[OAUTH2 ERROR]", err?.response?.data ?? err.message);
    res.send("❌ Erro ao verificar. Tente novamente.");
  }
});

// ─── Rota raiz ────────────────────────────────────────────────────────────────
app.get("/", (_, res) => res.send("✅ Bot online."));

app.listen(3000, () => console.log("🌐 Servidor OAuth2 rodando na porta 3000"));
