# Coco USB Setup

ESP-Mosaico의 Coco 앱에 자신의 OpenAI API 키를 USB로 저장하는 설정 페이지입니다.

**설정 화면: https://growdai1y.github.io/coco-setup/**

## 사용 방법

1. USB 키 설정 기능을 지원하는 Coco 펌웨어를 기기에서 실행합니다. Vibe Mode가 아닌 Coco 앱에서 설정합니다.
2. 데이터 통신이 가능한 USB 케이블로 Mosaico를 PC에 연결합니다.
3. PC Chrome 또는 Edge에서 위 설정 화면을 열고 **USB로 Mosaico 연결**을 누릅니다.
4. Mosaico의 console/control 포트를 선택합니다. 포트가 두 개라면 응답이 없는 경우 다른 포트로 다시 연결합니다. 다른 Mosaico 도구가 포트를 사용하고 있으면 연결을 해제하세요.
5. 자신의 API 키를 붙여넣고 **기기에 저장**을 누릅니다.
6. 저장 완료를 확인하고 **연결 해제** 후 Coco를 재부팅합니다. 다시 연결해 **등록됨**을 확인합니다.
7. USB 연결을 해제하고 Coco를 사용합니다. Wi-Fi는 기존 Vibe Mode 설정을 사용합니다.

특정 Device ID에 제한되지 않습니다. 연결한 기기의 ID를 자동으로 확인하고 표시합니다. 키는 해당 기기의 NVS에 저장되며 설정 페이지는 키를 GitHub나 외부 서버로 전송하지 않습니다. API 키를 이 저장소에 올리지 마세요.

키 저장은 OpenAI 인증 성공을 의미하지 않습니다. 실제 대화를 한 번 보내 API 사용 가능 여부를 확인하세요. 키를 교체하려면 같은 절차로 새 키를 저장합니다. 기존 키를 읽어오는 기능은 없습니다.

## 개발 및 배포

별도 백엔드나 빌드 단계 없이 GitHub Pages에서 정적 파일을 제공합니다. 저장소 `main` 브랜치의 루트를 게시하며 `.nojekyll`로 Jekyll 처리를 비활성화합니다. Web Serial은 지원되는 PC 브라우저와 HTTPS 또는 localhost가 필요합니다.

로컬 실행:

```sh
python -m http.server 8790 --bind 127.0.0.1
```

테스트(Node.js 24):

```sh
node --test tests/*.test.mjs
```

ESP-Iris 0.2 USB control 세션을 사용합니다. Coco RPC service `0xc0c0`, method `0x10`은 키 등록 여부(0/1), method `0x11`은 키 저장(성공 시 빈 응답)입니다. 기존 method 1/2는 변경하지 않습니다. 펌웨어와 설정 도구는 동일한 규약을 지원해야 합니다.

키는 1..1024바이트의 공백 없는 printable ASCII를 허용하며 앞뒤 공백은 제거합니다. 저장 중 연결이 끊기면 자동으로 다시 저장하지 않습니다. 재연결하여 상태를 확인하고 필요하면 사용자가 다시 저장하세요.
