/**
 * The text-to-speech adapter against a fake expo-speech: the language tag
 * each platform needs, interruption versus queueing, and the iOS voice choice.
 */
interface FakeUtterance {
  text: string;
  options: {
    language?: string;
    voice?: string;
    onDone?: () => void;
    onError?: () => void;
    onStopped?: () => void;
  };
}

const mockSpeech = {
  spoken: [] as FakeUtterance[],
  stops: 0,
  voices: [] as { identifier: string; language: string; quality: string }[],
};

jest.mock('expo-speech', () => ({
  speak: (text: string, options: FakeUtterance['options']) => {
    mockSpeech.spoken.push({ text, options });
  },
  stop: async () => {
    mockSpeech.stops += 1;
  },
  getAvailableVoicesAsync: async () => mockSpeech.voices,
}));

import { createExpoSpeechService } from '@/infrastructure/speech/expo-speech-service';

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

beforeEach(() => {
  mockSpeech.spoken = [];
  mockSpeech.stops = 0;
  mockSpeech.voices = [];
});

describe('expo speech service', () => {
  it('asks Android for the bare language, so English is not read by the device language voice', () => {
    const android = createExpoSpeechService('android');
    android.speak('cat', { language: 'en-US' });
    android.speak('gato', { language: 'es-MX' });
    expect(mockSpeech.spoken.map((u) => u.options.language)).toEqual(['en', 'es']);

    const ios = createExpoSpeechService('ios');
    ios.speak('cat', { language: 'en-US' });
    expect(mockSpeech.spoken[2]?.options.language).toBe('en-US');
  });

  it('a new speech cuts off the current one: onStopped, never onDone', () => {
    const service = createExpoSpeechService('android');
    const first = { onDone: jest.fn(), onStopped: jest.fn() };
    service.speak('Listen and tap the right picture', { language: 'en-US', ...first });
    service.speak('dog', { language: 'en-US' });
    expect(first.onStopped).toHaveBeenCalledTimes(1);
    // The engine reporting the end of the cut-off text later is ignored.
    mockSpeech.spoken[0]?.options.onDone?.();
    expect(first.onDone).not.toHaveBeenCalled();
    expect(mockSpeech.stops).toBe(2);
  });

  it('a queued speech waits for the current one instead of stopping it', () => {
    const service = createExpoSpeechService('android');
    const word = { onDone: jest.fn(), onStopped: jest.fn() };
    const cheer = { onDone: jest.fn(), onStopped: jest.fn() };
    service.speak('cat', { language: 'en-US', ...word });
    service.speak('Great job!', { language: 'en-US', queue: true, ...cheer });
    expect(mockSpeech.stops).toBe(1);
    mockSpeech.spoken[0]?.options.onDone?.();
    mockSpeech.spoken[1]?.options.onDone?.();
    expect(word.onDone).toHaveBeenCalledTimes(1);
    expect(cheer.onDone).toHaveBeenCalledTimes(1);
    expect(word.onStopped).not.toHaveBeenCalled();
  });

  it('stop() cuts off everything that is playing or queued, once', () => {
    const service = createExpoSpeechService('android');
    const a = { onDone: jest.fn(), onStopped: jest.fn() };
    const b = { onDone: jest.fn(), onStopped: jest.fn() };
    service.speak('C', { language: 'en-US', ...a });
    service.speak('A', { language: 'en-US', queue: true, ...b });
    service.stop();
    service.stop();
    expect(a.onStopped).toHaveBeenCalledTimes(1);
    expect(b.onStopped).toHaveBeenCalledTimes(1);
    mockSpeech.spoken[1]?.options.onError?.();
    expect(b.onDone).not.toHaveBeenCalled();
  });

  it('reports the end once even if the engine sends both done and error', () => {
    const service = createExpoSpeechService('android');
    const onDone = jest.fn();
    service.speak('cat', { language: 'en-US', onDone });
    mockSpeech.spoken[0]?.options.onDone?.();
    mockSpeech.spoken[0]?.options.onError?.();
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('uses the best installed iOS voice once the list is loaded', async () => {
    mockSpeech.voices = [
      { identifier: 'com.apple.speech.synthesis.voice.Zarvox', language: 'en-US', quality: 'Default' },
      { identifier: 'com.apple.voice.compact.en-US.Samantha', language: 'en-US', quality: 'Default' },
      { identifier: 'com.apple.voice.enhanced.en-US.Ava', language: 'en-US', quality: 'Enhanced' },
    ];
    const service = createExpoSpeechService('ios');
    service.speak('before the list', { language: 'en-US' });
    expect(mockSpeech.spoken[0]?.options.voice).toBeUndefined();
    await flush();
    service.speak('cat', { language: 'en-US' });
    expect(mockSpeech.spoken[1]?.options.voice).toBe('com.apple.voice.enhanced.en-US.Ava');
  });

  it('never picks a voice on Android, where listed voices may not be downloaded', async () => {
    mockSpeech.voices = [{ identifier: 'en-us-x-tpf-network', language: 'en-US', quality: 'Enhanced' }];
    const service = createExpoSpeechService('android');
    await flush();
    service.speak('cat', { language: 'en-US' });
    expect(mockSpeech.spoken[0]?.options.voice).toBeUndefined();
  });
});
