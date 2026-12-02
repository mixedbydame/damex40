export function localClockAngles(now: Date) {
  const seconds = now.getSeconds();
  const minutes = now.getMinutes() + seconds / 60;
  return {
    hour: (now.getHours() % 12 + minutes / 60) * 30,
    minute: minutes * 6,
    second: seconds * 6,
  };
}