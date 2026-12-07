import {IrisSerial} from './iris-serial.mjs';
import {SetupController, supported} from './app-state.mjs';
const $ = id => document.getElementById(id);
const messages = {disconnected: 'Coco를 실행한 뒤 USB 연결 버튼을 누르세요.', connecting: 'Coco 응답을 확인하고 있습니다…', ready: '연결했습니다. 자신의 API 키를 붙여넣으세요.', saving: '기기에 저장하고 있습니다. USB를 분리하지 마세요.', saved: '저장했습니다. 연결을 해제하고 Coco를 재부팅한 뒤 등록 상태를 확인하세요.'};
function message(value, error = false) {$('status').textContent = value; $('status').dataset.error = String(error);}
function clearKey() {$('key').value = ''; $('key').type = 'password'; $('reveal').textContent = '보기'; $('reveal').setAttribute('aria-pressed', 'false');}
const client = new IrisSerial({onDisconnect(error) {controller.lost(); clearKey(); message(error.message, true);}});
const controller = new SetupController(client, render);
function render() {
  const busy = ['connecting', 'saving', 'disconnecting'].includes(controller.state);
  const connected = client.connected;
  $('connect').disabled = busy || connected;
  $('disconnect').disabled = busy || !connected;
  for (const id of ['key', 'save', 'reveal']) $(id).disabled = busy || !connected;
  $('badge').textContent = connected ? '연결됨' : '연결 전';
  $('registered').textContent = controller.present === null ? '등록 여부 미확인' : controller.present ? '등록됨' : '미등록';
  $('device').hidden = !connected;
  if (connected && controller.device) $('device').textContent = '기기 ID · ' + controller.device.deviceId;
  if (messages[controller.state]) message(messages[controller.state]);
}
$('connect').addEventListener('click', async () => {
  try {
    const port = await navigator.serial.requestPort({filters: [{usbVendorId: 0x303a}]});
    await controller.connect(port);
    if (controller.present) message('이 기기에 키가 등록되어 있습니다. USB 연결을 해제하고 사용할 수 있습니다. 키를 바꾸려면 새 키를 저장하세요.');
  } catch (error) {
    if (error.name === 'NotFoundError') message('포트 선택을 취소했습니다. 연결 버튼으로 다시 시도할 수 있습니다.');
    else message(error.message, true);
  }
});
$('disconnect').addEventListener('click', async () => {await controller.disconnect(); clearKey(); message('USB 연결을 해제했습니다. Coco를 재부팅하거나 케이블을 분리할 수 있습니다.');});
$('form').addEventListener('submit', async event => {
  event.preventDefault();
  try {await controller.save($('key').value);}
  catch (error) {message(error.message, true);}
  finally {clearKey();}
});
$('reveal').addEventListener('click', () => {const shown = $('key').type === 'password'; $('key').type = shown ? 'text' : 'password'; $('reveal').textContent = shown ? '숨기기' : '보기'; $('reveal').setAttribute('aria-pressed', String(shown));});
window.addEventListener('pagehide', () => {clearKey(); void controller.disconnect();});
render();
if (!supported(navigator, window.isSecureContext)) {
  $('connect').disabled = true;
  message('이 브라우저에서는 USB 설정을 사용할 수 없습니다. Web Serial을 지원하는 PC Chrome 또는 Edge에서 localhost나 HTTPS 주소로 여세요.', true);
}
