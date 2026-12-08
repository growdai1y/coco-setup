# Coco USB Setup

[Open Coco Setup](https://growdai1y.github.io/coco-setup/)

Save your own OpenAI API key to an ESP-Mosaico running Coco, directly over USB.

The **Telegram chat** panel saves your bot token, chat ID, Mosaico display name, and Telegram display name through the same USB connection. Open the panel, enter only the fields you want to change, and select **Save chat settings**. Disconnect and restart Coco to apply. Group IDs keep their minus sign; display names support up to 64 UTF-8 bytes each. Blank fields preserve existing values, including empty values. All-blank submissions are not sent. Updated firmware is required for partial saves; older firmware rejects them safely. Tokens are never read back or sent to this website.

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

Tests require Node.js 24. USB uses the ESP-Iris 0.2 control interface: service `0xc0c0`, method `0x10` for key status and `0x11` for saving. Telegram uses `0x12` for status and `0x13` for saving a partial profile (zero-length fields retain stored values). Fields are length-prefixed UTF-8 in bot token, chat ID, Telegram display name, Mosaico display name order. The firmware commits the profile to NVS and verifies readback before acknowledging. Existing methods 1/2 are unchanged. Older firmware can still save an API key; chat settings show **Update Coco** until supported firmware is installed. Keys accept 1-1024 printable ASCII bytes without internal whitespace. A new key replaces the previous one; interrupted saves are never retried automatically.
