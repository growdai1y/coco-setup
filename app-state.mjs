export const supported = (navigator, secure) => Boolean(secure && navigator.serial);
export function normalizeKey(value) {
  const key = value.trim();
  if (!/^[\x21-\x7e]{1,1024}$/.test(key)) throw Error('Enter 1-1024 ASCII characters, with no spaces or line breaks.');
  return key;
}
export class SetupController {
  constructor(client, changed = () => {}) {
    this.client = client; this.changed = changed; this.state = 'disconnected'; this.present = null; this.generation = 0;
  }
  update(state) {this.state = state; this.changed(this);}
  lost() {this.generation++; this.present = null; this.update('disconnected');}
  async status() {
    const response = await this.client.rpc(0x10, new Uint8Array());
    if (response.length !== 1 || response[0] > 1) throw Error('Cannot check key status. Update Coco and try again.');
    this.present = response[0] === 1;
  }
  async connect(port) {
    if (['connecting', 'saving', 'disconnecting'].includes(this.state)) throw Error('Please wait for the current operation.');
    const generation = ++this.generation; this.update('connecting');
    try {
      await this.client.disconnect(); this.device = await this.client.connect(port);
      await this.status(); if (generation !== this.generation) throw Error('USB connection changed. Reconnect your device.');
      this.update('ready');
    } catch (error) {await this.client.disconnect(); this.present = null; this.update('error'); throw error;}
  }
  async save(value) {
    if (!this.client.connected || !['ready', 'saved', 'error'].includes(this.state)) throw Error('Connect Coco via USB first.');
    const bytes = new TextEncoder().encode(normalizeKey(value));
    const generation = this.generation; this.update('saving');
    try {
      const response = await this.client.rpc(0x11, bytes);
      if (response.length || generation !== this.generation || !this.client.connected) throw Error('Save not confirmed. Reconnect and check key status.');
      await this.status();
      if (!this.present || generation !== this.generation) throw Error('Could not confirm key status. Reconnect and try again.');
      this.update('saved');
    } catch (error) {if (generation === this.generation) this.update('error'); throw error;}
    finally {bytes.fill(0);}
  }
  async disconnect() {
    this.generation++; this.present = null; this.update('disconnecting');
    try {await this.client.disconnect();} finally {this.update('disconnected');}
  }
}
