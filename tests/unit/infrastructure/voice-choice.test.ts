import { engineLanguage, pickIosVoice } from '@/infrastructure/speech/voice-choice';

const voice = (identifier: string, language: string, quality = 'Default') => ({ identifier, language, quality });

describe('voice choice', () => {
  it('gives Android the bare language subtag and other platforms the full tag', () => {
    expect(engineLanguage('en-US', 'android')).toBe('en');
    expect(engineLanguage('pt_BR', 'android')).toBe('pt');
    expect(engineLanguage('fr', 'android')).toBe('fr');
    expect(engineLanguage('en-US', 'ios')).toBe('en-US');
    expect(engineLanguage('es-MX', 'web')).toBe('es-MX');
  });

  it('prefers premium, then enhanced, then the compact voice', () => {
    const voices = [
      voice('com.apple.voice.compact.en-US.Samantha', 'en-US'),
      voice('com.apple.voice.enhanced.en-US.Evan', 'en-US', 'Enhanced'),
      voice('com.apple.voice.premium.en-US.Zoe', 'en-US'),
    ];
    expect(pickIosVoice(voices, 'en-US')).toBe('com.apple.voice.premium.en-US.Zoe');
    expect(pickIosVoice(voices.slice(0, 2), 'en-US')).toBe('com.apple.voice.enhanced.en-US.Evan');
  });

  it('keeps American English over a better voice from another region', () => {
    const voices = [
      voice('com.apple.voice.premium.en-GB.Serena', 'en-GB'),
      voice('com.apple.voice.compact.en-US.Samantha', 'en-US'),
    ];
    expect(pickIosVoice(voices, 'en-US')).toBe('com.apple.voice.compact.en-US.Samantha');
    expect(pickIosVoice([voices[0]!], 'en-US')).toBe('com.apple.voice.premium.en-GB.Serena');
  });

  it('never picks a novelty or Eloquence voice, or another language', () => {
    const voices = [
      voice('com.apple.speech.synthesis.voice.Bubbles', 'en-US'),
      voice('com.apple.eloquence.en-US.Grandma', 'en-US'),
      voice('com.apple.voice.compact.es-MX.Paulina', 'es-MX'),
    ];
    expect(pickIosVoice(voices, 'en-US')).toBeNull();
    expect(pickIosVoice(voices, 'es-MX')).toBe('com.apple.voice.compact.es-MX.Paulina');
    expect(pickIosVoice([], 'fr-FR')).toBeNull();
  });
});
