const express = require("express");
const scdl = require("soundcloud-downloader").default;
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 8080;
const clientid = "";

const requests = {};
const LIMIT = 20;

setInterval(() => {
    for (let ip in requests) {
        requests[ip] = 0;
    }
}, 60000);

app.get("/download", async (req, res) => {
    const ip = req.ip;

    requests[ip] = (requests[ip] || 0) + 1;

    if (requests[ip] > LIMIT) {
        return res.status(429).json({ error: "calm down fat ass nigga" });
    }

    const url = req.query.url;

    if (!url) {
        return res.status(400).json({ error: "URL not provided btw." });
    }

    try {
        const info = await scdl.getInfo(url, clientid);

        const safeTitle = info.title.replace(/[<>:"/\\|?*]+/g, "");
        const filePath = path.join(__dirname, `${safeTitle}.mp3`);

        const stream = await scdl.download(url, clientid);
        const writeStream = fs.createWriteStream(filePath);

        stream.pipe(writeStream);

        writeStream.on("finish", () => {
            res.download(filePath, `${safeTitle}.mp3`, () => {
                fs.unlinkSync(filePath);
            });
        });

    } catch (err) {
        res.status(500).json({ error: "error downloading music", details: err.message + " btw" });
    }
});

app.listen(PORT, () => {
    console.log(`server cookin on http://localhost:${PORT}`);
});