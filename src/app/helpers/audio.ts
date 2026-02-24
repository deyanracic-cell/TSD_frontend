

export function playError(): void {
  const audio = new Audio('../../assets/sounds/error_sound.mp3');
    audio.load();
    audio.play();
    window.navigator.vibrate([
      100, 30, 100, 30, 100, 200, 200, 30, 200, 30, 200, 200, 100, 30, 100, 30, 100
    ]);
}


export function playNotification(): void {
  const audio = new Audio('../../assets/sounds/notification_sound.mp3');
    audio.load();
    audio.play();
    window.navigator.vibrate([
      100, 30, 100, 30, 100, 200, 200, 30, 200, 30, 200, 200, 100, 30, 100, 30, 100
    ]);
}
