require("dotenv").config();

const { Telegraf, Markup } = require("telegraf");

const bot = new Telegraf(process.env.BOT_TOKEN);

// ======= CONFIG =======
const MAIN_CHANNEL = process.env.MAIN_CHANNEL; // -100xxxxxxxxxx
const CHANNEL_1 = process.env.CHANNEL_1; // @channel1
const CHANNEL_2 = process.env.CHANNEL_2; // @channel2

const PHOTO =
  process.env.PHOTO ||
  "https://picsum.photos/800/400";

const TEXT = `
👋 Assalomu alaykum!

Asosiy kanalga kirish uchun avval quyidagi 2 ta kanalga a'zo bo'ling.

✅ A'zo bo'lgach "Tekshirish" tugmasini bosing.
`;

// Join requestlarni saqlash
const requests = new Map();

// ======= Join Request =======
bot.on("chat_join_request", async (ctx) => {
  try {
    const req = ctx.update.chat_join_request;

    requests.set(req.from.id, {
      chatId: req.chat.id,
      userId: req.from.id,
    });

    await ctx.telegram.sendPhoto(req.from.id, PHOTO, {
      caption: TEXT,
      reply_markup: {
        inline_keyboard: [
          [
            {
              text: "📢 Kanal 1",
              url: `https://t.me/${CHANNEL_1.replace("@", "")}`,
            },
          ],
          [
            {
              text: "📢 Kanal 2",
              url: `https://t.me/${CHANNEL_2.replace("@", "")}`,
            },
          ],
          [
            {
              text: "✅ Tekshirish",
              callback_data: "check_sub",
            },
          ],
        ],
      },
    });
  } catch (err) {
    console.log(err);
  }
});
// ======= CHECK SUBSCRIPTION =======
bot.action("check_sub", async (ctx) => {
  try {
    const userId = ctx.from.id;

    const request = requests.get(userId);

    if (!request) {
      return ctx.answerCbQuery("❌ Ariza topilmadi!", {
        show_alert: true,
      });
    }

    const member1 = await ctx.telegram.getChatMember(CHANNEL_1, userId);
    const member2 = await ctx.telegram.getChatMember(CHANNEL_2, userId);

    const ok = ["member", "administrator", "creator"];

    const joined1 = ok.includes(member1.status);
    const joined2 = ok.includes(member2.status);

    if (!joined1 || !joined2) {
      return ctx.answerCbQuery(
        "❌ Avval ikkala kanalga ham a'zo bo'ling!",
        { show_alert: true }
      );
    }

    await ctx.telegram.approveChatJoinRequest(
      request.chatId,
      request.userId
    );

    requests.delete(userId);

    await ctx.editMessageCaption(
      "✅ Tabriklaymiz!\n\nSizning arizangiz tasdiqlandi."
    );

    await ctx.answerCbQuery("✅ Tasdiqlandi!");
  } catch (err) {
    console.log(err);

    ctx.answerCbQuery("❌ Xatolik yuz berdi.");
  }
});
// ======= START =======
bot.start((ctx) => {
  ctx.reply(
    "👋 Salom!\n\nMaxfiy kanalga ariza yuboring. Bot sizga avtomatik xabar yuboradi."
  );
});

// ======= ERROR HANDLER =======
bot.catch((err) => {
  console.error("BOT ERROR:", err);
});

// ======= LAUNCH =======
bot.launch()
  .then(() => {
    console.log("✅ Bot ishga tushdi.");
  })
  .catch(console.error);

// ======= STOP =======
process.once("SIGINT", () => bot.stop("SIGINT"));
process.once("SIGTERM", () => bot.stop("SIGTERM"));