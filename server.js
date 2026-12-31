const express = require('express');
const cors = require('cors');
const youtubedl = require('yt-dlp-exec');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Cookies फाइल का रास्ता तय करो और उसे /tmp में कॉपी करो (Permission Error से बचने के लिए)
const secretCookiesPath = process.env.YTDLP_COOKIES_FILE || '/etc/secrets/youtube-cookies.txt';
const tempCookiesPath = '/tmp/yt-cookies.txt';

if (fs.existsSync(secretCookiesPath)) {
    fs.copyFileSync(secretCookiesPath, tempCookiesPath);
    console.log('Cookies loaded from secret file');
} else if (fs.existsSync(path.join(__dirname, 'cookies.txt'))) {
    fs.copyFileSync(path.join(__dirname, 'cookies.txt'), tempCookiesPath);
    console.log('Cookies loaded from local file');
}

// yt-dlp के लिए कॉमन ऑप्शंस (JS चैलेंज सॉल्व करने के लिए Node.js और EJS इस्तेमाल करेगा)
const commonOptions = {
    noCheckCertificates: true,
    noWarnings: true,
    jsRuntimes: 'node',
    remoteComponents: 'ejs:github',
    cookies: tempCookiesPath, // yt-dlp-exec में 'cookies' ऑप्शन इस्तेमाल होता है
};

app.post('/download', async (req, res) => {
    const { url } = req.body;
    if (!url) return res.status(400).json({ error: 'YouTube link do' });

    const outputFile = path.join(__dirname, 'audio_' + Date.now() + '.mp3');

    try {
        await youtubedl(url, {
            ...commonOptions,
            extractAudio: true,
            audioFormat: 'mp3',
            output: outputFile,
        });

        res.download(outputFile, 'song.mp3', () => {
            if (fs.existsSync(outputFile)) fs.unlinkSync(outputFile);
        });
    } catch (err) {
        console.error('Download error:', err.message);
        res.status(500).json({ error: 'Download fail hua' });
    }
});

app.get('/stream', async (req, res) => {
    const { url } = req.query;
    if (!url) return res.status(400).send('YouTube link do');

    try {
        const audioUrl = await youtubedl(url, {
            ...commonOptions,
            format: 'bestaudio[ext=m4a]/bestaudio',
            getUrl: true,
        });

        const cleanUrl = String(audioUrl).trim().split('\n')[0];
        res.redirect(302, cleanUrl);
    } catch (err) {
        console.error('Stream error:', err.message);
        res.status(500).json({ error: 'Stream fail hua' });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
    console.log('Backend port ' + PORT + ' pe chal raha hai');
});
