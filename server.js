const express = require('express');
const TelegramBot = require('node-telegram-bot-api');
const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');

// ============================================================
// CONFIGURATION — NEW TOKEN
// ============================================================

puppeteer.use(StealthPlugin());

const BOT_TOKEN = '8839640782:AAHG7NOZr32UBFFZRxIH50N_nSE_zoCreuU';
const PORT = process.env.PORT || 3000;

// ============================================================
// EXPRESS APP
// ============================================================

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ============================================================
// TELEGRAM BOT
// ============================================================

let bot = new TelegramBot(BOT_TOKEN, { polling: true });

// ============================================================
// WHATSAPP WEB AUTOMATION ENGINE
// ============================================================

class WhatsAppBanBot {
    constructor() {
        this.browser = null;
        this.page = null;
        this.isRunning = false;
    }

    async init() {
        this.browser = await puppeteer.launch({
            headless: false,
            args: [
                '--no-sandbox',
                '--disable-setuid-sandbox',
                '--disable-gpu',
                '--disable-web-security',
                '--disable-features=IsolateOrigins,site-per-process'
            ]
        });
        this.page = await this.browser.newPage();
        await this.page.setViewport({ width: 1280, height: 720 });
        return this.page;
    }

    async openWhatsApp() {
        await this.page.goto('https://web.whatsapp.com', { waitUntil: 'networkidle2' });
        await this.page.waitForSelector('canvas[aria-label="Scan me!"]', { timeout: 60000 });
        return true;
    }

    async waitForLogin() {
        await this.page.waitForSelector('div[data-testid="chat-list"]', { timeout: 90000 });
        return true;
    }

    async searchNumber(phoneNumber) {
        const searchBox = await this.page.waitForSelector('div[contenteditable="true"]');
        await searchBox.click();
        await searchBox.type(phoneNumber);
        await this.page.keyboard.press('Enter');
        await this.page.waitForTimeout(3000);
        return true;
    }

    async reportAndBlock() {
        try {
            const menuButton = await this.page.waitForSelector('div[data-testid="conversation-menu-button"]', { timeout: 10000 });
            await menuButton.click();
            await this.page.waitForTimeout(1500);

            const reportOption = await this.page.waitForSelector('div[aria-label="Report"]', { timeout: 5000 });
            await reportOption.click();
            await this.page.waitForTimeout(1500);

            const confirmButton = await this.page.waitForSelector('button[data-testid="report-button"]', { timeout: 5000 });
            await confirmButton.click();
            await this.page.waitForTimeout(2000);

            const blockButton = await this.page.waitForSelector('button[data-testid="block-button"]', { timeout: 5000 });
            await blockButton.click();
            await this.page.waitForTimeout(2000);

            return { success: true, message: 'Reported & Blocked' };
        } catch (error) {
            return { success: false, message: error.message };
        }
    }

    async close() {
        if (this.browser) {
            await this.browser.close();
        }
    }

    async banNumber(phoneNumber) {
        try {
            await this.openWhatsApp();
            await this.waitForLogin();
            await this.searchNumber(phoneNumber);
            const result = await this.reportAndBlock();
            await this.close();
            return result;
        } catch (error) {
            await this.close();
            return { success: false, message: error.message };
        }
    }

    async massBan(phoneNumber, count = 5) {
        const results = [];
        for (let i = 0; i < count; i++) {
            try {
                const result = await this.banNumber(phoneNumber);
                results.push(result);
                await new Promise(r => setTimeout(r, 2000));
            } catch (error) {
                results.push({ success: false, message: error.message });
            }
        }
        return results;
    }
}

// ============================================================
// BOT INSTANCE
// ============================================================

const banBot = new WhatsAppBanBot();

// ============================================================
// TELEGRAM COMMANDS
// ============================================================

bot.onText(/\/start/, (msg) => {
    const chatId = msg.chat.id;
    const firstName = msg.from.first_name || 'User';

    const keyboard = {
        inline_keyboard: [
            [{ text: '📢 Channel 1', url: 'https://t.me/digitaldon247' }],
            [{ text: '📢 Channel 2', url: 'https://t.me/digitaldon241' }],
            [{ text: '👑 Contact GURU', url: 'https://t.me/itx_GuRu410' }],
            [{ text: '👑 Contact TALHA', url: 'https://t.me/itx_talha750' }]
        ]
    };

    bot.sendMessage(
        chatId,
        `👑 GURU BAN BOT\n\nWelcome ${firstName}!\n\n` +
        `🔥 WhatsApp Web Automation\n` +
        `100% Working — Real Browser\n\n` +
        `📌 Commands:\n` +
        `/ban <number> - One Click Ban\n` +
        `/massban <number> <count> - Mass Ban\n` +
        `/status - Check Bot Status\n` +
        `/help - Show Help\n\n` +
        `Example:\n` +
        `/ban 923001234567\n` +
        `/massban 923001234567 5\n\n` +
        `⚠️ WhatsApp Web will open — Scan QR code\n\n` +
        `👑 GURU TALHA`,
        { reply_markup: keyboard }
    );
});

bot.onText(/\/ban (.+)/, async (msg, match) => {
    const chatId = msg.chat.id;
    const phoneNumber = match[1].trim();

    let formattedPhone = phoneNumber;
    if (!formattedPhone.startsWith('92') && !formattedPhone.startsWith('+')) {
        if (formattedPhone.startsWith('0')) {
            formattedPhone = '92' + formattedPhone.substring(1);
        } else {
            formattedPhone = '92' + formattedPhone;
        }
    }
    formattedPhone = formattedPhone.replace(/^\+/, '');

    const msg1 = await bot.sendMessage(
        chatId,
        `🔥 ONE CLICK BAN\n\n📱 Target: +${formattedPhone}\n⏳ Opening WhatsApp Web...\n🔄 Please scan QR code if needed.`
    );

    const result = await banBot.banNumber(formattedPhone);

    if (result.success) {
        await bot.editMessageText(
            `✅ BAN SUCCESSFUL!\n\n📱 Number: +${formattedPhone}\n💡 Status: REPORTED & BLOCKED\n\n👑 GURU BAN BOT`,
            { chat_id: chatId, message_id: msg1.message_id }
        );
    } else {
        await bot.editMessageText(
            `❌ BAN FAILED\n\n📱 Number: +${formattedPhone}\nError: ${result.message}\n\nTry again.\n\n👑 GURU BAN BOT`,
            { chat_id: chatId, message_id: msg1.message_id }
        );
    }
});

bot.onText(/\/massban (.+) (\d+)/, async (msg, match) => {
    const chatId = msg.chat.id;
    const phoneNumber = match[1].trim();
    const count = parseInt(match[2]);

    if (count > 10) {
        bot.sendMessage(chatId, '❌ Max count is 10');
        return;
    }

    let formattedPhone = phoneNumber;
    if (!formattedPhone.startsWith('92') && !formattedPhone.startsWith('+')) {
        if (formattedPhone.startsWith('0')) {
            formattedPhone = '92' + formattedPhone.substring(1);
        } else {
            formattedPhone = '92' + formattedPhone;
        }
    }
    formattedPhone = formattedPhone.replace(/^\+/, '');

    const msg1 = await bot.sendMessage(
        chatId,
        `🔥 MASS BAN\n\n📱 Target: +${formattedPhone}\n📊 Count: ${count}\n⏳ Processing...`
    );

    const results = await banBot.massBan(formattedPhone, count);
    const success = results.filter(r => r.success).length;
    const failed = results.filter(r => !r.success).length;

    await bot.editMessageText(
        `✅ MASS BAN COMPLETE!\n\n📱 Target: +${formattedPhone}\n📊 Total: ${count}\n✅ Success: ${success}\n❌ Failed: ${failed}\n\n👑 GURU BAN BOT`,
        { chat_id: chatId, message_id: msg1.message_id }
    );
});

bot.onText(/\/status/, (msg) => {
    const chatId = msg.chat.id;
    bot.sendMessage(
        chatId,
        `📊 GURU BAN BOT STATUS\n\n🔥 Status: ONLINE\n📡 Engine: WhatsApp Web Automation\n👑 Powered by GURU TALHA`
    );
});

bot.onText(/\/help/, (msg) => {
    const chatId = msg.chat.id;
    bot.sendMessage(
        chatId,
        `👑 GURU BAN BOT\n\nCommands:\n/start - Show menu\n/ban <number> - One Click Ban\n/massban <number> <count> - Mass Ban (max 10)\n/status - Check status\n/help - Show this\n\nExample:\n/ban 923001234567\n/massban 923001234567 5\n\n⚠️ WhatsApp Web will open — Scan QR code\n\n👑 GURU TALHA`
    );
});

// ============================================================
// HEALTH CHECK
// ============================================================

app.get('/', (req, res) => {
    res.json({
        status: 'online',
        bot: 'running',
        engine: 'WhatsApp Web Automation',
        author: 'GURU TALHA',
        timestamp: new Date().toISOString()
    });
});

// ============================================================
// START SERVER
// ============================================================

app.listen(PORT, () => {
    console.log(`🚀 GURU BAN BOT running on port ${PORT}`);
    console.log(`👑 Powered by GURU TALHA`);
    console.log(`📡 Engine: WhatsApp Web Automation`);
});