(function () {
  'use strict';
  const { KEYS, MODES, formatNote, buildHarmony } = window.Harmonic;
  const $ = id => document.getElementById(id);
  const tonic = $('tonic');
  const mode = $('mode');
  const chordGrid = $('chord-grid');
  let harmony;
  let selectedDegree = 0;
  let feedbackTimer;

  const whiteKeys = [
    { pitch: 0, name: 'C' }, { pitch: 2, name: 'D' }, { pitch: 4, name: 'E' },
    { pitch: 5, name: 'F' }, { pitch: 7, name: 'G' }, { pitch: 9, name: 'A' },
    { pitch: 11, name: 'B' }
  ];
  const blackKeys = [
    { pitch: 1, after: 1 }, { pitch: 3, after: 2 }, { pitch: 6, after: 4 },
    { pitch: 8, after: 5 }, { pitch: 10, after: 6 }
  ];

  function element(tag, className, content) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content !== undefined) node.textContent = content;
    return node;
  }

  function renderPiano(chord) {
    const piano = $('piano');
    piano.replaceChildren();
    piano.setAttribute('aria-label', 'Notas destacadas no piano: ' + chord.notes.map(note => note.label).join(', '));
    const active = new Map(chord.notes.map(note => [note.pitch, note]));
    const makeKey = (key, color) => {
      const node = element('div', 'piano-key ' + color);
      const selected = active.get(key.pitch);
      if (selected) {
        node.classList.add('active');
        if (key.pitch === chord.root.pitch) node.classList.add('root');
      }
      const label = selected ? selected.label : key.name;
      if (label) node.append(element('span', 'key-label', label));
      node.setAttribute('aria-hidden', 'true');
      return node;
    };
    const whites = element('div', 'white-keys');
    whiteKeys.forEach(key => whites.append(makeKey(key, 'white-key')));
    piano.append(whites);
    blackKeys.forEach(key => {
      const node = makeKey(key, 'black-key');
      node.style.left = (key.after * 100 / 7) + '%';
      piano.append(node);
    });
  }

  function selectChord(index) {
    selectedDegree = index;
    const chord = harmony.chords[index];
    [...chordGrid.children].forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    $('detail-title').textContent = chord.symbol;
    $('detail-degree').textContent = chord.roman + ' · ' + chord.degreeName;
    $('detail-quality').textContent = chord.quality;
    const names = ['Fundamental', 'Terça', 'Quinta', 'Sétima'];
    const notes = chord.notes.map((note, i) => {
      const tile = element('div', 'detail-note' + (i === 0 ? ' root-note' : ''));
      tile.append(element('strong', '', note.label), element('span', '', names[i]));
      return tile;
    });
    $('detail-notes').replaceChildren(...notes);
    renderPiano(chord);
  }

  function render() {
    const size = Number(document.querySelector('input[name="size"]:checked').value);
    harmony = buildHarmony(tonic.value, mode.value, size);
    const scaleName = MODES[mode.value].name.toLocaleLowerCase('pt-BR');
    $('scale-title').textContent = formatNote(tonic.value) + ' ' + scaleName;
    $('chord-count').textContent = size === 3 ? '7 tríades' : '7 tétrades';
    $('scale-notes').replaceChildren(...harmony.scale.map((note, i) => {
      const tile = element('div', 'scale-note' + (i === 0 ? ' scale-root' : ''));
      tile.append(element('span', 'scale-degree', (i + 1) + 'º'), element('strong', '', note.label));
      return tile;
    }));
    chordGrid.replaceChildren(...harmony.chords.map((chord, i) => {
      const button = element('button', 'chord-card ' + chord.family);
      button.type = 'button';
      button.setAttribute('aria-pressed', 'false');
      button.setAttribute('aria-label', chord.roman + ', ' + chord.symbol + ', ' + chord.quality);
      button.append(
        element('span', 'roman', chord.roman),
        element('strong', 'chord-symbol', chord.symbol),
        element('span', 'card-quality', chord.quality),
        element('span', 'card-notes', chord.notes.map(note => note.label).join(' · '))
      );
      button.addEventListener('click', () => selectChord(i));
      return button;
    }));
    selectChord(selectedDegree);
    $('copy-status').textContent = '';
  }

  function fallbackCopy(value) {
    const area = element('textarea', 'clipboard-buffer');
    area.value = value;
    area.setAttribute('readonly', '');
    document.body.append(area);
    area.select();
    let copied = false;
    try { copied = document.execCommand('copy'); } finally { area.remove(); }
    $('copy').focus();
    if (!copied) throw new Error('Falha ao copiar');
  }

  async function copyField() {
    const value = $('scale-title').textContent + ' — ' + (harmony.size === 3 ? 'tríades' : 'tétrades') + '\n' +
      harmony.chords.map(chord => chord.roman + ': ' + chord.symbol + ' (' + chord.notes.map(note => note.label).join(', ') + ')').join('\n');
    const status = $('copy-status');
    clearTimeout(feedbackTimer);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        try { await navigator.clipboard.writeText(value); } catch { fallbackCopy(value); }
      } else {
        fallbackCopy(value);
      }
      status.textContent = 'Campo harmônico copiado!';
    } catch {
      status.textContent = 'Não foi possível copiar automaticamente neste navegador.';
    }
    feedbackTimer = setTimeout(() => { status.textContent = ''; }, 5000);
  }

  KEYS.forEach(key => {
    const option = element('option', '', formatNote(key));
    option.value = key;
    tonic.append(option);
  });
  tonic.value = 'C';
  [tonic, mode, ...document.querySelectorAll('input[name="size"]')].forEach(control => control.addEventListener('change', render));
  $('copy').addEventListener('click', copyField);
  render();
})();
