# Validação do Christmas World 2.1

## Diagnóstico de 19/12/2026

Windows, Ryzen 5 5600GT, virtualização habilitada no firmware e nenhum hipervisor ativo. Android Emulator 37.3.10, AVD CW com Android 15 x86_64. A aceleração está indisponível. A saída literal de `emulator -accel-check` foi:

```text
accel:
6
Android Emulator hypervisor driver is not installed on this machine
accel
```

Com `-accel off`, o emulador registrou:

```text
ERROR        | Software CPU emulation (-accel off) is not supported. A hardware CPU accelerator is required (or set ANDROID_I_WANT_MY_TCG=yes to force TCG software emulation).
```

Ao tentar a alternativa TCG com uma CPU, inicialização a frio, SwiftShader, sem Vulkan e sem snapshots, o Android não completou o boot. Os testes incluíram uma segunda configuração de rede simulada e outra sem Bluetooth emulado. O ADB chegou a listar `emulator-5556 offline` e `emulator-5560 offline`. A consulta de boot retornou `adb.exe: device offline`. Na última tentativa o processo saiu e a consulta retornou `adb.exe: device 'emulator-5564' not found`. O log também registrou `WARNING | x86_64 emulation may not work without hardware acceleration!`. Não foi possível isolar a causa interna da falha de TCG. Nenhum driver foi instalado ou recurso do Windows alterado. Não houve instalação no emulador nem em aparelho físico.

Para retomar em uma máquina de testes, confira a [aceleração do emulador Android no Windows](https://developer.android.com/studio/run/emulator-acceleration). Se o responsável pelo computador autorizar a configuração do Windows Hypervisor Platform, ative-o, reinicie e repita `emulator -accel-check`. Só prossiga com o emulador quando `adb devices` indicar `device` e `adb shell getprop sys.boot_completed` responder `1`.

## O que o teste automatizado cobre

Com um APK compilado, Python 3.12, Chrome e Playwright, na raiz do repositório:

```powershell
$fixture = Join-Path ([System.IO.Path]::GetTempPath()) ([guid]::NewGuid().ToString())
python -I android/check_apk.py android/build/outputs/apk/debug/ChristmasWorld-debug.apk $fixture
node android/offline.cjs $fixture
```

O primeiro programa verifica o ZIP, as duas arquiteturas e a igualdade dos arquivos da interface. Ele executa no Python do computador os módulos extraídos do APK local de confiança e consulta as 24 portas. O segundo inicia o Chrome em perfil vazio e offline, atende as requisições com esses arquivos e uma resposta local de calendário, simula a ponte de PNG, compara os bytes de salvar e compartilhar, reabre a página, confere a decoração e o rascunho, as frases, a pista e a rádio. O teste não executa Java, MediaStore, FileProvider ou Android WebView.

## Roteiro pendente em Android

1. Use um perfil de teste limpo, sem instalação anterior. Não remova dados pessoais. Instale o APK de teste, sem abri-lo. Para ADB, use `adb -s SERIAL install Christmas-World-2.1.apk`, substituindo SERIAL pelo dispositivo de teste.
2. Antes da primeira abertura, ative o modo avião e desligue o Wi-Fi. Abra Christmas World. Verifique a ilustração, a contagem, a mensagem do dia e a rádio local. O player de links deve informar que está sem conexão.
3. Pegue um presente e aplique o enfeite tocando nos galhos. Mova-o arrastando, acenda a árvore e escolha **Salvar cena como cartão**. Gere uma frase, edite e confirme a prévia. Salve o PNG. Abra-o na galeria em Pictures/Christmas World e confira os 1080 × 1350 pixels.
4. Ainda em modo avião, toque em **Compartilhar**. Confira a prévia na folha do Android e entregue a um editor local de imagens. Confirme que ele abre o PNG real com a decoração e a frase. Não é necessário enviar mensagem. Aplicativos de destino podem exigir rede para enviar.
5. Encerre e reabra o app sem internet. Confira o álbum, o enfeite, as luzes e o rascunho. Teste a opção de movimento reduzido.
6. Depois de religar a rede, teste faixas e playlists nos dois serviços, a abertura externa e a volta à rádio. Registre modelo, versão do Android, versão do WebView e resultado de cada etapa.
