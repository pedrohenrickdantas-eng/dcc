const {
  Client,
  GatewayIntentBits,
  Partials,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  PermissionFlagsBits,
  ChannelType,
  AttachmentBuilder,
} = require("discord.js");
const path  = require("path");
const fs    = require("fs");
const axios = require("axios");

const DB_PATH = path.join(__dirname, "db.json");
function loadDB() {
  if (!fs.existsSync(DB_PATH)) fs.writeFileSync(DB_PATH, JSON.stringify({}));
  return JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
}

require("dotenv").config();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
  partials: [Partials.Message, Partials.Channel, Partials.GuildMember],
});

// ─── Idiomas ─────────────────────────────────────────────────────────────────
// Cada idioma tem sua própria categoria com canais exclusivos.
const LANGUAGES = [
  {
    code: "br",
    label: "Português",
    flag: "🇧🇷",
    color: 0x009c3b,
    categoryName: "🇧🇷 Português",
    channels: [
      "🧸👀𝙣𝙤𝙫𝙤𝙨-𝙢𝙚𝙢𝙗𝙧𝙤𝙨",
      "🧸👀𝐋𝐈𝐍𝐊",
      "🧸👀vendedor",
      "🧸👀𝐀𝐐𝐔𝐈",
      "🧸👀𝐆𝐑𝐔𝐏𝐎",
      "🧸👀𝐁𝐎𝐎𝐒𝐓",
      "🧸👀𝐕𝐄𝐑𝐈𝐅𝐈𝐂𝐀𝐑𝐒𝐄",
    ],
  },
  {
    code: "us",
    label: "English",
    flag: "🇺🇸",
    color: 0x3c5a99,
    categoryName: "🇺🇸 English",
    channels: [
      "🧸👀𝙣𝙚𝙬-𝙢𝙚𝙢𝙗𝙚𝙧𝙨",
      "🧸👀𝐋𝐈𝐍𝐊",
      "🧸👀seller",
      "🧸👀𝐇𝐄𝐑𝐄",
      "🧸👀𝐆𝐑𝐎𝐔𝐏",
      "🧸👀𝐁𝐎𝐎𝐒𝐓",
      "🧸👀𝐕𝐄𝐑𝐈𝐅𝐘",
    ],
  },
  {
    code: "es",
    label: "Español",
    flag: "🇪🇸",
    color: 0xaa151b,
    categoryName: "🇪🇸 Español",
    channels: [
      "🧸👀𝙣𝙪𝙚𝙫𝙤𝙨-𝙢𝙞𝙚𝙢𝙗𝙧𝙤𝙨",
      "🧸👀𝐋𝐈𝐍𝐊",
      "🧸👀v3ndedor",
      "🧸👀𝐀𝐐𝐔𝐈",
      "🧸👀𝐆𝐑𝐔𝐏𝐎",
      "🧸👀𝐁𝐎𝐎𝐒𝐓",
      "🧸👀𝐕𝐄𝐑𝐈𝐅𝐈𝐂𝐀𝐑𝐒𝐄",
    ],
  },
];

// ─── Categorias compartilhadas (visíveis para TODOS os idiomas verificados) ───
// Servem como fachada — todos os cargos de idioma podem ver, mas não escrever.
const SHARED_CATEGORIES = [
  {
    name: "FACHADA ANTI BAN",
    channels: ["voice-chat", "memes"],
  },
  {
    name: "FACHADA ANTI BAN",
    channels: ["free-fire", "valorant", "pixel-gun"],
  },
];

// ─── Permissões bloqueadas para cargos de idioma ─────────────────────────────
const DENY_PERMS = [
  PermissionFlagsBits.SendMessages,
  PermissionFlagsBits.SendMessagesInThreads,
  PermissionFlagsBits.CreatePublicThreads,
  PermissionFlagsBits.CreatePrivateThreads,
  PermissionFlagsBits.AddReactions,
  PermissionFlagsBits.Connect,
  PermissionFlagsBits.Speak,
  PermissionFlagsBits.Stream,
  PermissionFlagsBits.UseEmbeddedActivities,
];

// ─── Ready ────────────────────────────────────────────────────────────────────
client.once("clientReady", () => {
  console.log(`✅ Logged in as ${client.user.tag}`);
});

// ─── Comando !setup ───────────────────────────────────────────────────────────
client.on("messageCreate", async (message) => {
  if (message.author.bot || !message.guild) return;

  console.log(`[MSG] ${message.author.tag}: "${message.content}"`);

  if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) return;

  if (message.content === "!setup") {
    await message.delete().catch(() => {});
    await runSetup(message.guild, message.channel);
  }

  if (message.content === "!sendlinks") {
    await message.delete().catch(() => {});
    await sendLinkEmbeds(message.guild, message.channel);
  }

  if (message.content === "!sendaqui") {
    await message.delete().catch(() => {});
    await sendAquiEmbeds(message.guild, message.channel);
  }

  if (message.content === "!sendgrupo") {
    await message.delete().catch(() => {});
    await sendGrupoEmbeds(message.guild, message.channel);
  }

  if (message.content === "!sendboost") {
    await message.delete().catch(() => {});
    await sendBoostEmbeds(message.guild, message.channel);
  }

  if (message.content === "!sendverify") {
    await message.delete().catch(() => {});
    await sendVerifyEmbeds(message.guild, message.channel);
  }

  if (message.content === "!restore") {
    await message.delete().catch(() => {});
    await restoreMembers(message.guild, message.channel);
  }
});

// ─── Botões ───────────────────────────────────────────────────────────────────
client.on("interactionCreate", async (interaction) => {
  if (!interaction.isButton()) return;

  // Botão de verificação OAuth2
  if (interaction.customId.startsWith("verify_action_")) {
    const lang = interaction.customId.replace("verify_action_", "");
    const oauthUrl = `https://discord.com/api/oauth2/authorize` +
      `?client_id=${process.env.CLIENT_ID}` +
      `&redirect_uri=${encodeURIComponent(process.env.REDIRECT_URI)}` +
      `&response_type=code` +
      `&scope=identify%20guilds.join` +
      `&state=${lang}`;

    const labels = { br: "✅ Clique aqui para verificar", us: "✅ Click here to verify", es: "✅ Haz clic aquí para verificarte" };

    return interaction.reply({
      content: labels[lang] ?? "✅ Click to verify:",
      components: [
        new ActionRowBuilder().addComponents(
          new ButtonBuilder()
            .setLabel("🔐 Verificar / Verify / Verificarse")
            .setStyle(ButtonStyle.Link)
            .setURL(oauthUrl)
        ),
      ],
      ephemeral: true,
    });
  }

  if (!interaction.customId.startsWith("lang_")) return;

  const code = interaction.customId.replace("lang_", "");
  const lang = LANGUAGES.find((l) => l.code === code);
  if (!lang) return;

  await interaction.deferReply({ ephemeral: true });

  const guild  = interaction.guild;
  const member = interaction.member;

  const roleName = `${lang.flag} ${lang.label}`;
  const role = guild.roles.cache.find((r) => r.name === roleName);

  if (!role) {
    return interaction.editReply({ content: "❌ Cargo não encontrado. Contate um administrador." });
  }

  // Remove cargos de outros idiomas antes de adicionar o novo
  const allLangRoleNames = LANGUAGES.map((l) => `${l.flag} ${l.label}`);
  for (const [, r] of member.roles.cache) {
    if (allLangRoleNames.includes(r.name) && r.name !== roleName) {
      await member.roles.remove(r).catch(() => {});
    }
  }

  await member.roles.add(role);

  // Welcome DM
  const dmMessages = {
    br: `👋 Bem-vindo(a) ao servidor!\n\nVocê agora tem acesso aos canais em **Português**.\nGuarde o link caso precise: ${process.env.INVITE_LINK}`,
    us: `👋 Welcome to the server!\n\nYou now have access to the **English** channels.\nSave the link in case you need it: ${process.env.INVITE_LINK}`,
    es: `👋 ¡Bienvenido/a al servidor!\n\nAhora tienes acceso a los canales en **Español**.\nGuarda el link por si lo necesitas: ${process.env.INVITE_LINK}`,
  };
  interaction.member.send(dmMessages[code]).catch(() => {});

  const replies = {
    br: `✅ Pronto! Você agora tem acesso aos canais em **Português**.\n⚠️ Apenas leitura — não é possível enviar mensagens.`,
    us: `✅ Done! You now have access to the **English** channels.\n⚠️ Read-only — you cannot send messages.`,
    es: `✅ ¡Listo! Ahora tienes acceso a los canales en **Español**.\n⚠️ Solo lectura — no puedes enviar mensajes.`,
  };

  await interaction.editReply({ content: replies[code] ?? "✅ Verified!" });
});

// ─── Setup principal ──────────────────────────────────────────────────────────
async function runSetup(guild, logChannel) {
  const status = await logChannel.send("⚙️ Configurando servidor…");

  await guild.roles.fetch();
  await guild.channels.fetch();

  // 1. Cria os cargos de idioma
  const langRoles = {}; // code → Role
  for (const lang of LANGUAGES) {
    const roleName = `${lang.flag} ${lang.label}`;
    let role = guild.roles.cache.find((r) => r.name === roleName);
    if (!role) {
      role = await guild.roles.create({
        name: roleName,
        color: lang.color,
        reason: "Setup de idiomas",
      });
    }
    langRoles[lang.code] = role;
  }

  const allLangRoles = Object.values(langRoles);

  // 2. Canal de verificação — visível para quem ainda NÃO tem cargo de idioma
  let verifyChannel = guild.channels.cache.find(
    (c) => c.name === "verificacao" && c.type === ChannelType.GuildText
  );
  if (!verifyChannel) {
    verifyChannel = await guild.channels.create({
      name: "verificacao",
      type: ChannelType.GuildText,
      topic: "Selecione seu idioma para acessar o servidor.",
      permissionOverwrites: [
        // @everyone pode ver mas não escrever
        {
          id: guild.roles.everyone,
          allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.ReadMessageHistory],
          deny: [PermissionFlagsBits.SendMessages],
        },
        // Quem já tem cargo de idioma não enxerga mais o canal de verificação
        ...allLangRoles.map((role) => ({
          id: role,
          deny: [PermissionFlagsBits.ViewChannel],
        })),
      ],
    });
  }

  // 3. Categorias exclusivas por idioma
  for (const lang of LANGUAGES) {
    const role = langRoles[lang.code];

    // Invisível para @everyone e para outros idiomas; visível (só leitura) para o cargo deste idioma
    const overrides = [
      { id: guild.roles.everyone, deny: [PermissionFlagsBits.ViewChannel] },
      {
        id: role,
        allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.ReadMessageHistory],
        deny: DENY_PERMS,
      },
    ];

    let category = guild.channels.cache.find(
      (c) => c.name === lang.categoryName && c.type === ChannelType.GuildCategory
    );
    if (!category) {
      category = await guild.channels.create({
        name: lang.categoryName,
        type: ChannelType.GuildCategory,
        permissionOverwrites: overrides,
      });
    }

    for (const chName of lang.channels) {
      const exists = guild.channels.cache.find(
        (c) => c.name === chName && c.parentId === category.id
      );
      if (!exists) {
        await guild.channels.create({
          name: chName,
          type: ChannelType.GuildText,
          parent: category.id,
          permissionOverwrites: overrides,
        });
      }
    }
  }

  // 4. Categorias compartilhadas (FACHADA ANTI BAN)
  // Visíveis para TODOS os cargos de idioma — nenhum pode escrever
  const sharedOverrides = [
    { id: guild.roles.everyone, deny: [PermissionFlagsBits.ViewChannel] },
    ...allLangRoles.map((role) => ({
      id: role,
      allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.ReadMessageHistory],
      deny: DENY_PERMS,
    })),
  ];

  for (const shared of SHARED_CATEGORIES) {
    const sharedCategory = await guild.channels.create({
      name: shared.name,
      type: ChannelType.GuildCategory,
      permissionOverwrites: sharedOverrides,
    });

    for (const chName of shared.channels) {
      await guild.channels.create({
        name: chName,
        type: ChannelType.GuildText,
        parent: sharedCategory.id,
        permissionOverwrites: sharedOverrides,
      });
    }
  }

  // 5. Embed de verificação
  const embed = new EmbedBuilder()
    .setColor(0x5865f2)
    .setTitle("🌐 Selecione seu idioma | Select your language | Seleccione su idioma")
    .setDescription(
      [
        "🇧🇷 Clique na sua bandeira para acessar o servidor!",
        "🇺🇸 Click your flag to access the server!",
        "🇪🇸 ¡Haz clic en tu bandera para acceder al servidor!",
        "",
        "🇧🇷 **Português** · 🇺🇸 **English** · 🇪🇸 **Español**",
        "",
        "⚠️ Acesso somente leitura • Read-only • Solo lectura",
      ].join("\n")
    )
    .setFooter({ text: "Verificação única • One-time verification • Verificación única" });

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId("lang_br")
      .setLabel("🇧🇷 Português")
      .setStyle(ButtonStyle.Success),
    new ButtonBuilder()
      .setCustomId("lang_us")
      .setLabel("🇺🇸 English")
      .setStyle(ButtonStyle.Primary),
    new ButtonBuilder()
      .setCustomId("lang_es")
      .setLabel("🇪🇸 Español")
      .setStyle(ButtonStyle.Danger)
  );

  await verifyChannel.send({ embeds: [embed], components: [row] });

  await status.edit(
    `✅ Setup concluído!\n` +
    `📌 Verificação: ${verifyChannel}\n` +
    `📁 Categorias por idioma: ${LANGUAGES.map((l) => `**${l.categoryName}**`).join(", ")}\n` +
    `📁 Categorias fachada: **FACHADA ANTI BAN** (×2)\n` +
    `🎭 Cargos: ${LANGUAGES.map((l) => `**${l.flag} ${l.label}**`).join(", ")}`
  );
}

// ─── Embeds de link por idioma ────────────────────────────────────────────────
async function sendLinkEmbeds(guild, logChannel) {
  const status = await logChannel.send("📨 Enviando mensagens de link…");

  const linkMessages = [
    {
      channelName: "🧸👀𝐋𝐈𝐍𝐊",
      lang: "br",
      description: "**LINK DE CONVITE!!**\n\n➡️  https://discord.gg/G4w2QJGB",
    },
    {
      channelName: "🧸👀𝐋𝐈𝐍𝐊",
      lang: "us",
      description: "**INVITE LINK!!**\n\n➡️  https://discord.gg/G4w2QJGB",
    },
    {
      channelName: "🧸👀𝐋𝐈𝐍𝐊",
      lang: "es",
      description: "**LINK DE INVITACIÓN!!**\n\n➡️  https://discord.gg/G4w2QJGB",
    },
  ];

  // Categorias de cada idioma para encontrar o canal certo
  const categoryNames = {
    br: "🇧🇷 Português",
    us: "🇺🇸 English",
    es: "🇪🇸 Español",
  };

  const bannerPath = path.join(__dirname, "banner.png");

  for (const item of linkMessages) {
    // Encontra a categoria do idioma
    const category = guild.channels.cache.find(
      (c) => c.name === categoryNames[item.lang] && c.type === ChannelType.GuildCategory
    );
    if (!category) {
      console.log(`[WARN] Categoria não encontrada para idioma: ${item.lang}`);
      continue;
    }

    // Encontra o canal 🧸👀𝐋𝐈𝐍𝐊 dentro dessa categoria
    const channel = guild.channels.cache.find(
      (c) => c.name === item.channelName && c.parentId === category.id
    );
    if (!channel) {
      console.log(`[WARN] Canal ${item.channelName} não encontrado na categoria ${category.name}`);
      continue;
    }

    const banner = new AttachmentBuilder(bannerPath, { name: "banner.png" });

    const embed = new EmbedBuilder()
      .setColor(0xff0000)
      .setDescription(item.description)
      .setImage("attachment://banner.png");

    await channel.send({ embeds: [embed], files: [banner] });
    console.log(`[OK] Embed enviado em ${channel.name} (${item.lang})`);
  }

  await status.edit("✅ Embeds de link enviados em todos os idiomas!");
}

// ─── Embeds de AQUI/HERE por idioma ──────────────────────────────────────────
async function sendAquiEmbeds(guild, logChannel) {
  const status = await logChannel.send("📨 Enviando mensagens de AQUI/HERE…");

  const aquiMessages = [
    {
      channelName: "🧸👀𝐀𝐐𝐔𝐈",
      lang: "br",
      description:
        "**CONVIDE 5 PESSOAS PARA TER\nACESSO PERMANENTE**\n\n" +
        "**ATUALMENTE VOCÊ NÃO PODE VER OS\nCANAIS PORQUE NÃO TEM O CARGO**",
    },
    {
      channelName: "🧸👀𝐇𝐄𝐑𝐄",
      lang: "us",
      description:
        "**INVITE 5 PEOPLE TO GET\nPERMANENT ACCESS**\n\n" +
        "**CURRENTLY YOU CANNOT SEE THE\nCHANNELS BECAUSE YOU DON'T HAVE THE ROLE**",
    },
    {
      channelName: "🧸👀𝐀𝐐𝐔𝐈",
      lang: "es",
      description:
        "**INVITA A 5 PERSONAS PARA TENER\nACCESO PERMANENTE**\n\n" +
        "**ACTUALMENTE NO PUEDES VER LOS\nCANALES PORQUE NO TIENES EL CARGO**",
    },
  ];

  const categoryNames = {
    br: "🇧🇷 Português",
    us: "🇺🇸 English",
    es: "🇪🇸 Español",
  };

  const gifPath = path.join(__dirname, "gif1.gif");

  for (const item of aquiMessages) {
    const category = guild.channels.cache.find(
      (c) => c.name === categoryNames[item.lang] && c.type === ChannelType.GuildCategory
    );
    if (!category) {
      console.log(`[WARN] Categoria não encontrada para idioma: ${item.lang}`);
      continue;
    }

    const channel = guild.channels.cache.find(
      (c) => c.name === item.channelName && c.parentId === category.id
    );
    if (!channel) {
      console.log(`[WARN] Canal ${item.channelName} não encontrado em ${category.name}`);
      continue;
    }

    const gif = new AttachmentBuilder(gifPath, { name: "gif1.gif" });

    const embed = new EmbedBuilder()
      .setColor(0xff0000)
      .setDescription(item.description)
      .setImage("attachment://gif1.gif");

    await channel.send({ embeds: [embed], files: [gif] });
    console.log(`[OK] Embed enviado em ${channel.name} (${item.lang})`);
  }

  await status.edit("✅ Embeds de AQUI/HERE enviados em todos os idiomas!");
}

// ─── Embeds de GRUPO por idioma ───────────────────────────────────────────────
async function sendGrupoEmbeds(guild, logChannel) {
  const status = await logChannel.send("📨 Enviando mensagens de GRUPO…");

  const grupoMessages = [
    {
      channelName: "🧸👀𝐆𝐑𝐔𝐏𝐎",
      lang: "br",
      description: "**GRUPO DO TELEGRAM**\n\nhttps://t.me/backupclary",
    },
    {
      channelName: "🧸👀𝐆𝐑𝐎𝐔𝐏",
      lang: "us",
      description: "**TELEGRAM GROUP**\n\nhttps://t.me/backupclary",
    },
    {
      channelName: "🧸👀𝐆𝐑𝐔𝐏𝐎",
      lang: "es",
      description: "**GRUPO DE TELEGRAM**\n\nhttps://t.me/backupclary",
    },
  ];

  const categoryNames = {
    br: "🇧🇷 Português",
    us: "🇺🇸 English",
    es: "🇪🇸 Español",
  };

  for (const item of grupoMessages) {
    const category = guild.channels.cache.find(
      (c) => c.name === categoryNames[item.lang] && c.type === ChannelType.GuildCategory
    );
    if (!category) {
      console.log(`[WARN] Categoria não encontrada para idioma: ${item.lang}`);
      continue;
    }

    const channel = guild.channels.cache.find(
      (c) => c.name === item.channelName && c.parentId === category.id
    );
    if (!channel) {
      console.log(`[WARN] Canal ${item.channelName} não encontrado em ${category.name}`);
      continue;
    }

    const embed = new EmbedBuilder()
      .setColor(0xff0000)
      .setDescription(item.description);

    await channel.send({ embeds: [embed] });
    console.log(`[OK] Embed enviado em ${channel.name} (${item.lang})`);
  }

  await status.edit("✅ Embeds de GRUPO enviados em todos os idiomas!");
}

// ─── Embeds de BOOST por idioma ───────────────────────────────────────────────
async function sendBoostEmbeds(guild, logChannel) {
  const status = await logChannel.send("📨 Enviando mensagens de BOOST…");

  const boostMessages = [
    {
      channelName: "🧸👀𝐁𝐎𝐎𝐒𝐓",
      lang: "br",
      description:
        "**BOOST = ACESSO**\n\n" +
        "SE VOCÊ DER BOOST NO SERVIDOR O BOT TE DARÁ O CARGO PARA VER TODOS OS CANAIS!!!!",
    },
    {
      channelName: "🧸👀𝐁𝐎𝐎𝐒𝐓",
      lang: "us",
      description:
        "**BOOST = ACCESS**\n\n" +
        "IF YOU BOOST THE SERVER THE BOT WILL GIVE YOU THE ROLE TO SEE ALL THE CHANNELS!!!!",
    },
    {
      channelName: "🧸👀𝐁𝐎𝐎𝐒𝐓",
      lang: "es",
      description:
        "**BOOST = ACCESO**\n\n" +
        "SI BOOSTEAS EL SERVIDOR EL BOT TE DARA EL ROL PARA VER TODOS LOS CANALES!!!!",
    },
  ];

  const categoryNames = {
    br: "🇧🇷 Português",
    us: "🇺🇸 English",
    es: "🇪🇸 Español",
  };

  const gifPath = path.join(__dirname, "boost.gif");

  for (const item of boostMessages) {
    const category = guild.channels.cache.find(
      (c) => c.name === categoryNames[item.lang] && c.type === ChannelType.GuildCategory
    );
    if (!category) {
      console.log(`[WARN] Categoria não encontrada para idioma: ${item.lang}`);
      continue;
    }

    const channel = guild.channels.cache.find(
      (c) => c.name === item.channelName && c.parentId === category.id
    );
    if (!channel) {
      console.log(`[WARN] Canal ${item.channelName} não encontrado em ${category.name}`);
      continue;
    }

    const gif = new AttachmentBuilder(gifPath, { name: "boost.gif" });

    const embed = new EmbedBuilder()
      .setColor(0xff0000)
      .setDescription(item.description)
      .setImage("attachment://boost.gif");

    await channel.send({ embeds: [embed], files: [gif] });
    console.log(`[OK] Embed enviado em ${channel.name} (${item.lang})`);
  }

  await status.edit("✅ Embeds de BOOST enviados em todos os idiomas!");
}

// ─── Embeds de VERIFICARSE por idioma ────────────────────────────────────────
async function sendVerifyEmbeds(guild, logChannel) {
  const status = await logChannel.send("📨 Enviando mensagens de VERIFICAR…");

  const verifyMessages = [
    {
      channelName: "🧸👀𝐕𝐄𝐑𝐈𝐅𝐈𝐂𝐀𝐑𝐒𝐄",
      lang: "br",
      description:
        "𝐕𝐄𝐑𝐈𝐅𝐈𝐐𝐔𝐄-𝐒𝐄 𝐏𝐀𝐑𝐀 𝐍𝐀𝐎 𝐍𝐎𝐒 𝐏𝐄𝐑𝐃𝐄𝐑\n" +
        "𝘔𝘌𝘋𝘐𝘋𝘈 𝘋𝘌 𝘚𝘌𝘎𝘜𝘙𝘈𝘕𝘊𝘈 𝘊𝘖𝘕𝘛𝘙𝘈 𝘉𝘈𝘕𝘐𝘔𝘌𝘕𝘛𝘖𝘚, 𝘝𝘌𝘙𝘐𝘍𝘐𝘘𝘜𝘌-𝘚𝘌 𝘗𝘈𝘙𝘈 𝘍𝘈𝘡𝘌𝘙 𝘗𝘈𝘙𝘛𝘌 𝘋𝘌 𝘕𝘖𝘚",
      button: "✅ Verificar",
    },
    {
      channelName: "🧸👀𝐕𝐄𝐑𝐈𝐅𝐘",
      lang: "us",
      description:
        "𝐕𝐄𝐑𝐈𝐅𝐘 𝐒𝐎 𝐘𝐎𝐔 𝐃𝐎𝐍'𝐓 𝐋𝐎𝐒𝐄 𝐔𝐒\n" +
        "𝘚𝘌𝘊𝘜𝘙𝘐𝘛𝘠 𝘔𝘌𝘈𝘚𝘜𝘙𝘌 𝘈𝘎𝘈𝘐𝘕𝘚𝘛 𝘉𝘈𝘕𝘚, 𝘝𝘌𝘙𝘐𝘍𝘠 𝘛𝘖 𝘉𝘌𝘊𝘖𝘔𝘌 𝘗𝘈𝘙𝘛 𝘖𝘍 𝘜𝘚",
      button: "✅ Verify",
    },
    {
      channelName: "🧸👀𝐕𝐄𝐑𝐈𝐅𝐈𝐂𝐀𝐑𝐒𝐄",
      lang: "es",
      description:
        "𝐕𝐄𝐑𝐈𝐅𝐈𝐂𝐀𝐓𝐄 𝐏𝐀𝐑𝐀 𝐍𝐎 𝐏𝐄𝐑𝐃𝐄𝐑𝐍𝐎𝐒\n" +
        "𝘔𝘌𝘋𝘐𝘋𝘈 𝘋𝘌 𝘚𝘌𝘎𝘜𝘙𝘐𝘋𝘈𝘋 𝘈𝘕𝘛𝘌 𝘉𝘈𝘕𝘌𝘖𝘚, 𝘝𝘌𝘙𝘐𝘍𝘐𝘊𝘈𝘛𝘌 𝘗𝘈𝘙𝘈 𝘍𝘖𝘙𝘔𝘈𝘙 𝘗𝘈𝘙𝘛𝘌 𝘋𝘌 𝘕𝘖𝘚𝘖𝘛𝘙𝘖𝘚",
      button: "✅ Verificarse",
    },
  ];

  const categoryNames = {
    br: "🇧🇷 Português",
    us: "🇺🇸 English",
    es: "🇪🇸 Español",
  };

  const gifPath = path.join(__dirname, "clary.gif");

  for (const item of verifyMessages) {
    const category = guild.channels.cache.find(
      (c) => c.name === categoryNames[item.lang] && c.type === ChannelType.GuildCategory
    );
    if (!category) {
      console.log(`[WARN] Categoria não encontrada para idioma: ${item.lang}`);
      continue;
    }

    const channel = guild.channels.cache.find(
      (c) => c.name === item.channelName && c.parentId === category.id
    );
    if (!channel) {
      console.log(`[WARN] Canal ${item.channelName} não encontrado em ${category.name}`);
      continue;
    }

    const gif = new AttachmentBuilder(gifPath, { name: "clary.gif" });

    const embed = new EmbedBuilder()
      .setColor(0xff0000)
      .setDescription(item.description)
      .setImage("attachment://clary.gif");

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId(`verify_action_${item.lang}`)
        .setLabel(item.button)
        .setStyle(ButtonStyle.Success)
    );

    await channel.send({ embeds: [embed], files: [gif], components: [row] });
    console.log(`[OK] Embed enviado em ${channel.name} (${item.lang})`);
  }

  await status.edit("✅ Embeds de VERIFICAR enviados em todos os idiomas!");
}

// ─── !restore — readiciona todos os membros do backup no servidor atual ────────
async function restoreMembers(guild, logChannel) {
  const db = loadDB();
  const users = Object.values(db);

  if (users.length === 0) {
    return logChannel.send("⚠️ Nenhum usuário no backup ainda.");
  }

  const status = await logChannel.send(`🔄 Restaurando **${users.length}** membros…`);
  let success = 0, failed = 0;

  for (const user of users) {
    try {
      await axios.put(
        `https://discord.com/api/guilds/${guild.id}/members/${user.id}`,
        { access_token: user.access_token },
        {
          headers: {
            Authorization: `Bot ${process.env.DISCORD_TOKEN}`,
            "Content-Type": "application/json",
          },
        }
      );
      success++;
    } catch (err) {
      console.log(`[RESTORE FAIL] ${user.username}: ${err?.response?.data?.message ?? err.message}`);
      failed++;
    }

    // Pequeno delay para não bater no rate limit da API
    await new Promise((r) => setTimeout(r, 500));
  }

  await status.edit(
    `✅ Restauração concluída!\n✔️ Sucesso: **${success}** | ❌ Falha: **${failed}**\n` +
    `_(Falhas geralmente ocorrem quando o token expirou — o usuário precisará verificar novamente)_`
  );
}

client.login(process.env.DISCORD_TOKEN);
