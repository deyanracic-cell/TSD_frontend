# HMSProject
Frontend мобильного приложения hms на Angular.

## Зависимости


## Сборка проекта

## Отладка

### Android отладка через Chrome
Для отладки на `android` устройстве необхдоимо выполнить следующие шаги (на примере терминала `PM75` Android 10):
1. Зайти в настройки телефона раздел *"О телефоне" - Номер сборки* (тапнуть 5 раз чтобы включить режим разработчика).
2. В настройках появится раздел "Система". Переходим в *Система - Для разработчиков* и включаем режим отладки по usb.
3. Подключаем устройство по **usb** к ПК, разрешаем отладку (запрос на отладку должен появиться при подключении) и запускаем на устройстве браузер chrome.
4. На машине разработчика запустить Chrome и перейти в раздел устройство: `chrome://inspect/#devices`
5. В разделе устройств установить флаг "Discover network targets".
6. В списке устройств должен появиться PM75.
7. Настроить `vscode` на подключение отладки к элементу `android-webview` в `launch.json`:
   ```json
   {
      "type": "android-webview",
      "request": "attach",
      "name": "Attach to Android WebView",
      "webRoot": "${workspaceFolder}",
      "skipFiles": [
        "<node_internals>/**",
        "${workspaceFolder}/node_modules/**/*.js"
      ],
    }
   ```
8. Открыть в браузере на мобильном устройстве адрес приложения для отладки, например: http://10.21.6.14:4200/#/login (в таком случае сервер отладки должен быть открыт на работу с внешними клиентами, например через указание 0.0.0.0 вместо локлхоста)
9. Используя `android-webview` подключиться к браузеру.

### Android отладка через приложение обертку
Шаги теже самые, что при подключении отладки на Android через браузер, но в настройках vscode нужно указать приложение:
```json
    {
      "type": "android-webview",
      "request": "attach",
      "name": "Android WebView (Cordova app)",
      "webRoot": "${workspaceFolder}",
      "skipFiles": [
        "<node_internals>/**",
        "${workspaceFolder}/node_modules/**/*.js"
      ],
      "application": "com.samberi.nevada" 
    }
```

### Android. Chrome не видит подключенное устройство
Если устройство не обнаруживается в `chrome://inspect/#devices`, то необходимо проверить его настройки с помощью `adb` (инструмент поставляется вместе с *Android Studio*).
```sh
$ adb devices
List of devices attached
22003523025756  no permissions (user in plugdev group; are your udev rules wrong?); see [http://developer.android.com/tools/device.html]
22062A0494      device
```
Чтобы пофиксить `no permissions` нужно выполнить следующие шаги:
- Добавить пользователя в группу (возможно понадобиться перелогиниться): 
  ```sh
  sudo usermod -aG plugdev $LOGNAME
  newgrp plugdev
  ```
- Если включение пользователя в группу не помогло, но пробуем выполнить следующие шаги:
  - Через `lsusb` получаем список подключенных устройств:
    ```shell
    $ lsusb
    Bus 002 Device 001: ID 1d6b:0003 Linux Foundation 3.0 root hub
    Bus 001 Device 006: ID 2a48:5103 POINTMOBILE PM75
    Bus 001 Device 004: ID 046d:0825 Logitech, Inc. Webcam C270
    Bus 001 Device 003: ID 046d:c52f Logitech, Inc. Unifying Receiver
    Bus 001 Device 002: ID 045e:00db Microsoft Corp. Natural Ergonomic Keyboard 4000 V1.0
    Bus 001 Device 018: ID 05e0:2106 Symbol Technologies SDA660-QRD _SN:FCF3338F
    Bus 001 Device 001: ID 1d6b:0002 Linux Foundation 2.0 root hub
    ```
  - Находим строку нужного устройства: `Bus 001 Device 018: ID 05e0:2106 Symbol Technologies SDA660-QRD _SN:FCF3338F`
  - Вычленяем **vid** и **pid** устрйоства: **05e0** и **2106**.
  - Создаем udev правила:  `sudo vi /etc/udev/rules.d/51-android.rules`
    ```rules
    SUBSYSTEM=="usb", ATTR{idVendor}=="05e0", ATTR{idProduct}=="2106", MODE="0666", GROUP="plugdev"
    ```
  - Применяем правила:
    ```sh
    sudo udevadm control --reload-rules
    adb devices
    ```
  - Если применение правил не помогло, пробуем выполнить следующие команды:
    ```sh
    sudo adb kill-server
    sudo adb start-server
    sudo adb devices
    ```
  - Последний шанс завести этот зоопарк - перезагрузка :-)

## Инструкции

### Порядок добавления нового интерфейса

### Использование общих компонент

#### Сканер штрихкода

#### Заставка ошибания загрузки

#### Калькуляторы
