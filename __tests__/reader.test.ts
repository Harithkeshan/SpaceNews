import {hostOf, isWebUrl, progressPercent} from '../src/features/articles/reader';

describe('isWebUrl', () => {
  it('allows normal web pages', () => {
    expect(isWebUrl('https://www.nasa.gov/news')).toBe(true);
    expect(isWebUrl('http://example.com')).toBe(true);
    expect(isWebUrl('  HTTPS://Example.com ')).toBe(true);
  });

  it('blocks links that would start another app or run code', () => {
    expect(isWebUrl('intent://scan/#Intent;scheme=zxing;end')).toBe(false);
    expect(isWebUrl('market://details?id=com.example')).toBe(false);
    expect(isWebUrl('mailto:someone@example.com')).toBe(false);
    expect(isWebUrl('tel:+123456789')).toBe(false);
    // eslint-disable-next-line no-script-url -- the point is to check it is blocked
    expect(isWebUrl('javascript:alert(1)')).toBe(false);
    expect(isWebUrl('file:///sdcard/secret.html')).toBe(false);
    expect(isWebUrl('')).toBe(false);
  });
});

describe('hostOf', () => {
  it('gives just the website name, in lower case', () => {
    expect(hostOf('https://www.NASA.gov/news/story?id=1#top')).toBe('www.nasa.gov');
    expect(hostOf('http://example.com:8080/x')).toBe('example.com');
  });

  it('gives null when it is not a web address', () => {
    expect(hostOf('mailto:a@b.c')).toBeNull();
    expect(hostOf('not a url')).toBeNull();
  });
});

describe('progressPercent', () => {
  it('turns 0 to 1 into a whole percent', () => {
    expect(progressPercent(0)).toBe(0);
    expect(progressPercent(0.456)).toBe(46);
    expect(progressPercent(1)).toBe(100);
  });

  it('keeps odd values inside 0 to 100', () => {
    expect(progressPercent(-0.5)).toBe(0);
    expect(progressPercent(3)).toBe(100);
    expect(progressPercent(Number.NaN)).toBe(0);
  });
});
