import {IrisSerial} from './iris-serial.mjs';
import {SetupController, supported} from './app-state.mjs';
const $ = id => document.getElementById(id);
const messages = {disconnected: 'Open Coco, then connect your device.', connecting: 'Connecting...', ready: 'Connected. Paste your API key below.', saving: 'Saving... Keep USB connected.', saved: 'Saved. Disconnect and restart Coco.'};
function message(value, error = false) {$('status').textContent = value; $('status').dataset.error = String(error);}
function clearKey() {$('key').value = ''; $('key').type = 'password'; $('reveal').textContent = 'Show'; $('reveal').setAttribute('aria-pressed', 'false');}
const client = new IrisSerial({onDisconnect(error) {controller.lost(); clearKey(); message(error.message, true);}});
const controller = new SetupController(client, render);
function render() {
  const busy = ['connecting', 'saving', 'disconnecting'].includes(controller.state);
  const connected = client.connected;
  $('connect').disabled = busy || connected;
  $('disconnect').disabled = busy || !connected;
  for (const id of ['key', 'save', 'reveal']) $(id).disabled = busy || !connected;
  $('badge').textContent = connected ? 'Connected' : 'Not connected';
  $('registered').textContent = controller.present === null ? 'Not checked' : controller.present ? 'Key saved' : 'No key';
  $('device').hidden = !connected;
  if (connected && controller.device) $('device').textContent = 'Device ID: ' + controller.device.deviceId;
  if (messages[controller.state]) message(messages[controller.state]);
}
$('connect').addEventListener('click', async () => {
  try {
    const port = await navigator.serial.requestPort({filters: [{usbVendorId: 0x303a}]});
    await controller.connect(port);
    if (controller.present) message('A key is already saved. You can disconnect, or replace it below.');
  } catch (error) {
    if (error.name === 'NotFoundError') message('Connection canceled. Try again when ready.');
    else message(error.message, true);
  }
});
$('disconnect').addEventListener('click', async () => {await controller.disconnect(); clearKey(); message('Disconnected. You can restart Coco or unplug USB.');});
$('form').addEventListener('submit', async event => {
  event.preventDefault();
  try {await controller.save($('key').value);}
  catch (error) {message(error.message, true);}
  finally {clearKey();}
});
$('reveal').addEventListener('click', () => {const shown = $('key').type === 'password'; $('key').type = shown ? 'text' : 'password'; $('reveal').textContent = shown ? 'Hide' : 'Show'; $('reveal').setAttribute('aria-pressed', String(shown));});
window.addEventListener('pagehide', () => {clearKey(); void controller.disconnect();});
render();
if (!supported(navigator, window.isSecureContext)) {
  $('connect').disabled = true;
  message('Open this page in desktop Chrome or Edge over HTTPS to use USB setup.', true);
}
