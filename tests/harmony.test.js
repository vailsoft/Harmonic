'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { KEYS, MODES, buildScale, buildHarmony } = require('../harmony.js');

const symbols = (key, mode, size) => buildHarmony(key, mode, size).chords.map(chord => chord.symbol);

test('C maior: tríades e tétrades diatônicas', () => {
  assert.deepEqual(symbols('C', 'major', 3), ['C', 'Dm', 'Em', 'F', 'G', 'Am', 'B°']);
  assert.deepEqual(symbols('C', 'major', 4), ['Cmaj7', 'Dm7', 'Em7', 'Fmaj7', 'G7', 'Am7', 'Bø7']);
});

test('A menor natural', () => {
  assert.deepEqual(symbols('A', 'minor', 3), ['Am', 'B°', 'C', 'Dm', 'Em', 'F', 'G']);
  assert.deepEqual(symbols('A', 'minor', 4), ['Am7', 'Bø7', 'Cmaj7', 'Dm7', 'Em7', 'Fmaj7', 'G7']);
});

test('A menor harmônica: dominante maior e sensível diminuta', () => {
  assert.deepEqual(symbols('A', 'harmonicMinor', 3), ['Am', 'B°', 'C+', 'Dm', 'E', 'F', 'G♯°']);
  assert.deepEqual(symbols('A', 'harmonicMinor', 4), ['Am(maj7)', 'Bø7', 'C+maj7', 'Dm7', 'E7', 'Fmaj7', 'G♯°7']);
});

test('Grafia diatônica: sustenidos, bemóis e dobrados', () => {
  const notes = (key, mode) => buildScale(key, mode).map(note => note.name);
  assert.deepEqual(notes('F', 'major'), ['F', 'G', 'A', 'Bb', 'C', 'D', 'E']);
  assert.deepEqual(notes('F#', 'major'), ['F#', 'G#', 'A#', 'B', 'C#', 'D#', 'E#']);
  assert.deepEqual(notes('Db', 'major'), ['Db', 'Eb', 'F', 'Gb', 'Ab', 'Bb', 'C']);
  assert.deepEqual(notes('G#', 'harmonicMinor'), ['G#', 'A#', 'B', 'C#', 'D#', 'E', 'F##']);
  assert.deepEqual(notes('Cb', 'minor'), ['Cb', 'Db', 'Ebb', 'Fb', 'Gb', 'Abb', 'Bbb']);
});

test('Todos os tons, escalas e tamanhos geram sete graus e notas válidas', () => {
  for (const key of KEYS) for (const mode of Object.keys(MODES)) for (const size of [3, 4]) {
    const field = buildHarmony(key, mode, size);
    assert.equal(field.scale.length, 7);
    assert.equal(new Set(field.scale.map(note => note.name[0])).size, 7);
    assert.equal(new Set(field.scale.map(note => note.pitch)).size, 7);
    assert.equal(field.chords.length, 7);
    const reference = buildHarmony('C', mode, size);
    field.chords.forEach((chord, degree) => {
      assert.equal(chord.notes.length, size);
      assert.equal(chord.degree, degree + 1);
      assert.equal(chord.notes[0], field.scale[degree]);
      assert.equal(chord.intervals[0], 0);
      assert.equal(new Set(chord.notes.map(note => note.pitch)).size, size);
      assert.ok(chord.symbol);
      assert.deepEqual(chord.intervals, reference.chords[degree].intervals);
      assert.equal(chord.quality, reference.chords[degree].quality);
    });
  }
});

test('Rejeita configurações inválidas', () => {
  assert.throws(() => buildScale('#'), RangeError);
  assert.throws(() => buildScale('C', 'invalid'), RangeError);
  assert.throws(() => buildHarmony('C', 'major', 5), RangeError);
});
