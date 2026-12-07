# Coco USB Setup

[Open Coco Setup](https://growdai1y.github.io/coco-setup/)

Save your own OpenAI API key to an ESP-Mosaico running Coco, directly over USB.

1. Open Coco on your device and connect it to your PC with a USB data cable.
2. Open the setup page in desktop Chrome or Edge and select **Connect via USB**.
3. Paste your key and select **Save to device**.
4. Disconnect and restart Coco. Reconnect to confirm **Key saved**.

Keys stay on the selected device. They are never sent to GitHub or this website. Any compatible Mosaico can connect; no fixed Device ID is required. Configure Wi-Fi in Vibe Mode first. Saving a key does not validate it with OpenAI.

## Development

Static HTML, CSS, and JavaScript; no backend or build step. GitHub Pages serves the root of `main` over HTTPS. Compatible Coco firmware with USB setup support is required.

```sh
python -m http.server 8790 --bind 127.0.0.1
node --test tests/*.test.mjs
```

Tests require Node.js 24. USB uses the ESP-Iris 0.2 control interface: service `0xc0c0`, method `0x10` for key status and `0x11` for saving. Existing methods 1/2 are unchanged. Keys accept 1-1024 printable ASCII bytes without internal whitespace. A new key replaces the previous one; interrupted saves are never retried automatically.
