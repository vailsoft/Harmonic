/* Harmonic — teoria musical independente da interface. */
(function (root) {
  'use strict';

  const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  const NATURAL_PITCHES = [0, 2, 4, 5, 7, 9, 11];
  const MODES = {
    major: { name: 'Maior', intervals: [0, 2, 4, 5, 7, 9, 11] },
    minor: { name: 'Menor natural', intervals: [0, 2, 3, 5, 7, 8, 10] },
    harmonicMinor: { name: 'Menor harmônica', intervals: [0, 2, 3, 5, 7, 8, 11] }
  };
  const KEYS = ['C', 'C#', 'Db', 'D', 'D#', 'Eb', 'E', 'F', 'F#', 'Gb', 'G', 'G#', 'Ab', 'A', 'A#', 'Bb', 'B', 'Cb'];
  const QUALITIES = {
    '0,4,7': { suffix: '', name: 'Maior', family: 'major' },
    '0,3,7': { suffix: 'm', name: 'Menor', family: 'minor' },
    '0,3,6': { suffix: '°', name: 'Diminuto', family: 'diminished' },
    '0,4,8': { suffix: '+', name: 'Aumentado', family: 'augmented' },
    '0,4,7,11': { suffix: 'maj7', name: 'Maior com 7ª maior', family: 'major' },
    '0,4,7,10': { suffix: '7', name: 'Dominante', family: 'major' },
    '0,3,7,10': { suffix: 'm7', name: 'Menor com 7ª menor', family: 'minor' },
    '0,3,7,11': { suffix: 'm(maj7)', name: 'Menor com 7ª maior', family: 'minor' },
    '0,3,6,10': { suffix: 'ø7', name: 'Meio-diminuto', family: 'diminished' },
    '0,3,6,9': { suffix: '°7', name: 'Diminuto com 7ª diminuta', family: 'diminished' },
    '0,4,8,11': { suffix: '+maj7', name: 'Aumentado com 7ª maior', family: 'augmented' }
  };
  const ROMANS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
  const DEGREE_NAMES = ['Tônica', 'Supertônica', 'Mediante', 'Subdominante', 'Dominante', 'Superdominante', 'Sensível / subtônica'];
  const mod = (number, divisor) => ((number % divisor) + divisor) % divisor;

  function formatNote(note) {
    return note.replace(/#/g, '♯').replace(/b/g, '♭');
  }

  function parseTonic(tonic) {
    if (!KEYS.includes(tonic)) throw new RangeError('Tonalidade inválida.');
    const letterIndex = LETTERS.indexOf(tonic[0]);
    const accidental = tonic.slice(1) === '#' ? 1 : tonic.slice(1) === 'b' ? -1 : 0;
    return { letterIndex, pitch: mod(NATURAL_PITCHES[letterIndex] + accidental, 12) };
  }

  function buildScale(tonic, mode = 'major') {
    const start = parseTonic(tonic);
    if (!Object.hasOwn(MODES, mode)) throw new RangeError('Escala inválida.');
    return MODES[mode].intervals.map((interval, degree) => {
      const pitch = mod(start.pitch + interval, 12);
      const letterIndex = mod(start.letterIndex + degree, 7);
      const accidental = mod(pitch - NATURAL_PITCHES[letterIndex] + 6, 12) - 6;
      const name = LETTERS[letterIndex] + (accidental >= 0 ? '#'.repeat(accidental) : 'b'.repeat(-accidental));
      return { name, label: formatNote(name), pitch, interval };
    });
  }

  function buildHarmony(tonic, mode = 'major', size = 3) {
    if (size !== 3 && size !== 4) throw new RangeError('Use tríades ou tétrades.');
    const scale = buildScale(tonic, mode);
    const chords = scale.map((rootNote, degree) => {
      const notes = Array.from({ length: size }, (_, index) => scale[(degree + index * 2) % 7]);
      const intervals = notes.map(note => mod(note.pitch - rootNote.pitch, 12));
      const quality = QUALITIES[intervals.join(',')];
      if (!quality) throw new Error('Qualidade não reconhecida.');
      let roman = ROMANS[degree];
      if (quality.family === 'minor' || quality.family === 'diminished') roman = roman.toLowerCase();
      if (quality.family === 'diminished') roman += quality.suffix.startsWith('ø') ? 'ø' : '°';
      if (quality.family === 'augmented') roman += '+';
      if (size === 4) roman += '7';
      return {
        degree: degree + 1, roman, root: rootNote, notes, intervals,
        symbol: rootNote.label + quality.suffix,
        quality: quality.name, family: quality.family,
        degreeName: degree === 6 ? (scale[6].interval === 11 ? 'Sensível' : 'Subtônica') : DEGREE_NAMES[degree]
      };
    });
    return { tonic, mode, size, scale, chords };
  }

  const api = { KEYS, MODES, formatNote, buildScale, buildHarmony };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Harmonic = api;
})(typeof globalThis === 'object' ? globalThis : this);
