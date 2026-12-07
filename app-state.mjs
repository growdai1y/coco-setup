export const supported = (navigator, secure) => Boolean(secure && navigator.serial);
export function normalizeKey(value) {
  const key = value.trim();
  if (!/^[\x21-\x7e]{1,1024}$/.test(key)) throw Error('키를 1~1024자의 영문·숫자·기호로 입력하세요. 키 내부의 공백이나 줄바꿈은 허용되지 않습니다.');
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
    if (response.length !== 1 || response[0] > 1) throw Error('키 상태를 확인하지 못했습니다. Coco 펌웨어 버전을 확인하세요.');
    this.present = response[0] === 1;
  }
  async connect(port) {
    if (['connecting', 'saving', 'disconnecting'].includes(this.state)) throw Error('다른 작업 중입니다.');
    const generation = ++this.generation; this.update('connecting');
    try {
      await this.client.disconnect(); this.device = await this.client.connect(port);
      await this.status(); if (generation !== this.generation) throw Error('USB 연결이 변경됐습니다.');
      this.update('ready');
    } catch (error) {await this.client.disconnect(); this.present = null; this.update('error'); throw error;}
  }
  async save(value) {
    if (!this.client.connected || !['ready', 'saved', 'error'].includes(this.state)) throw Error('먼저 Coco를 USB로 연결하세요.');
    const bytes = new TextEncoder().encode(normalizeKey(value));
    const generation = this.generation; this.update('saving');
    try {
      const response = await this.client.rpc(0x11, bytes);
      if (response.length || generation !== this.generation || !this.client.connected) throw Error('저장 결과를 확인하지 못했습니다. 다시 연결해 등록 상태를 확인하세요.');
      await this.status();
      if (!this.present || generation !== this.generation) throw Error('키 등록 상태를 확인하지 못했습니다.');
      this.update('saved');
    } catch (error) {if (generation === this.generation) this.update('error'); throw error;}
    finally {bytes.fill(0);}
  }
  async disconnect() {
    this.generation++; this.present = null; this.update('disconnecting');
    try {await this.client.disconnect();} finally {this.update('disconnected');}
  }
}
