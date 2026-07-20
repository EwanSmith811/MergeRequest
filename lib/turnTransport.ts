type TurnTransportInfo = {
  userAgent: string;
  platform?: string;
  maxTouchPoints?: number;
  streamingAvailable?: boolean;
};

export function needsBufferedTurnResponse({ userAgent, platform = '', maxTouchPoints = 0, streamingAvailable = true }: TurnTransportInfo) {
  const isIOS = /iPad|iPhone|iPod/i.test(userAgent) || (platform === 'MacIntel' && maxTouchPoints > 1);
  const isSafari = /Safari/i.test(userAgent) && !/Chrome|Chromium|CriOS|Edg|OPR|Android/i.test(userAgent);
  return isIOS || isSafari || !streamingAvailable;
}
