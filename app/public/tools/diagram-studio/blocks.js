/* San3a Diagram Studio: the blocks editor model.
 * parse(code, kind) splits Mermaid code into lines and finds the editable parts
 * of each line (labels, numbers, arrow styles) with their exact positions, so the
 * UI can edit a part and write it straight back into the code without touching
 * anything else. quickAdds(kind) returns "add a ..." actions per diagram family.
 */
(function () {
  'use strict';

  // ---------- helpers ----------
  function add(T, s, e, t, extra) {
    if (s < 0 || e < s) return;
    for (const x of T) if (s < x.e && e > x.s) return; // no overlaps
    T.push(Object.assign({ s, e, t }, extra || {}));
  }
  // Add a token for a group of a regex match made with the d flag.
  function addG(T, m, g, t, extra) {
    if (!m || !m.indices || !m.indices[g]) return;
    let [s, e] = m.indices[g];
    // trim spaces
    const str = m.input;
    while (s < e && /\s/.test(str[s])) s++;
    while (e > s && /\s/.test(str[e - 1])) e--;
    // strip surrounding quotes
    let quoted = false;
    if (e - s >= 2 && str[s] === '"' && str[e - 1] === '"') { s++; e--; quoted = true; }
    add(T, s, e, t, Object.assign({ quoted }, extra || {}));
  }
  function each(T, line, re, map) {
    for (const m of line.matchAll(re)) for (const g in map) addG(T, m, +g, map[g]);
  }
  function one(T, line, re, map) {
    const m = re.exec(line);
    if (m) for (const g in map) addG(T, m, +g, map[g]);
    return !!m;
  }
  const TITLE = /^\s*(?:title|section|accTitle:|accDescr:)\s+(.+)$/d;

  // ---------- flowchart-style node shapes (also used by block and kanban) ----------
  const SHAPES = [
    ['(((', ')))'], ['((', '))'], ['([', '])'], ['[[', ']]'], ['[(', ')]'], ['{{', '}}'],
    ['[/', null], ['[\\', null], ['(', ')'], ['[', ']'], ['{', '}'], ['>', ']']
  ];
  function shapes(T, line, kind) {
    const idRe = /[A-Za-z0-9_\u0600-\u06FF]+(?=[\[\(\{>])/g;
    let m;
    while ((m = idRe.exec(line))) {
      const at = m.index + m[0].length;
      for (const [open, close] of SHAPES) {
        if (!line.startsWith(open, at)) continue;
        const s = at + open.length;
        let e, end;
        if (line[s] === '"') {
          const q = line.indexOf('"', s + 1);
          if (q < 0) break;
          e = q + 1;
          end = close ? line.indexOf(close, e) : findTrap(line, e);
          if (end < 0) break;
        } else {
          end = close ? line.indexOf(close, s) : findTrap(line, s);
          if (end < 0) break;
          e = end;
        }
        let ts = s, te = e, quoted = false;
        if (line[ts] === '"' && line[te - 1] === '"' && te - ts >= 2) { ts++; te--; quoted = true; }
        add(T, ts, te, 'text', { quoted, shape: true, role: kind === 'kanban' ? 'card' : 'node' });
        idRe.lastIndex = end + (close ? close.length : 2);
        break;
      }
    }
  }
  function findTrap(line, from) {
    const a = line.indexOf('/]', from), b = line.indexOf('\\]', from);
    if (a < 0) return b; if (b < 0) return a; return Math.min(a, b);
  }

  const FLOW_ARROWS = ['-->', '---', '-.->', '==>', '<-->', '--o', '--x', '-.-', '===', '~~~'];
  const SEQ_ARROWS = ['->>', '-->>', '->', '-->', '-x', '--x', '-)', '--)'];

  // ---------- per-family line parsers ----------
  const P = {};

  P.flowchart = function (line) {
    const T = [];
    if (/^\s*(flowchart|graph|direction|classDef|class\s|style\s|linkStyle|click\s|end\s*$|%%)/.test(line)) return T;
    const sg = /^\s*subgraph\s+[^\s\[]+\s*\[(.+)\]\s*$/d.exec(line);
    if (sg) { addG(T, sg, 1, 'text', { role: 'group' }); return T; }
    const sg2 = /^\s*subgraph\s+(.+)$/d.exec(line);
    if (sg2) { addG(T, sg2, 1, 'text', { role: 'group' }); return T; }
    each(T, line, /\|([^|]*)\|/dg, { 1: 'text' });
    for (const m of line.matchAll(/(?:--|==|-\.)\s+([^\s>|][^>|]*?)\s+(?:-->|==>|\.->|---|===|-\.-)/dg)) {
      addG(T, m, 1, 'text');
      T.push({ s: m.indices[0][0], e: m.indices[0][1], t: 'skip' }); // keep this link's arrow out of the arrow picker
    }
    shapes(T, line, 'flowchart');
    for (const m of line.matchAll(/<?(?:-{2,}>|-{3,}|-\.+->|-\.+-|={2,}>|={3,}|--o|--x|~~~)/dg)) {
      const [s, e] = m.indices[0];
      add(T, s, e, 'arrow', { opts: FLOW_ARROWS });
    }
    return T.filter(t => t.t !== 'skip');
  };
  P.block = function (line) {
    const T = [];
    if (/^\s*(block-beta|columns|classDef|class\s|style\s|end\s*$|%%)/.test(line)) return T;
    shapes(T, line, 'block');
    return T;
  };
  P.kanban = function (line) {
    const T = [];
    if (/^\s*(kanban|%%)/.test(line)) return T;
    shapes(T, line, 'kanban');
    return T;
  };
  P.mindmap = function (line) {
    const T = [];
    if (/^\s*(mindmap|%%|::icon)/.test(line)) return T;
    const m = /^(\s*)(?:[\w-]*)(\(\(|\)\)|\(|\[|\{\{|\))(.*?)(\)\)|\(\(|\)|\]|\}\}|\()\s*(?::::.*)?$/d.exec(line);
    if (m) { addG(T, m, 3, 'text'); return T; }
    const w = /^\s*(.+?)\s*(?::::.*)?$/d.exec(line);
    if (w) addG(T, w, 1, 'text');
    return T;
  };
  P.sequence = function (line) {
    const T = [];
    if (/^\s*(sequenceDiagram|autonumber|end\s*$|activate|deactivate|%%)/.test(line)) return T;
    if (one(T, line, /^\s*(?:participant|actor)\s+\S+\s+as\s+(.+)$/d, { 1: 'text' })) return T;
    if (one(T, line, /^\s*Note\s+(?:over|left of|right of)\s+[^:]+:\s*(.+)$/d, { 1: 'text' })) return T;
    if (one(T, line, /^\s*(?:loop|alt|else|opt|par|and|critical|break|rect)\s+(.+)$/d, { 1: 'text' })) return T;
    const m = /^\s*[^\s:]+?\s*(-->>|->>|--x|-x|--\)|-\)|-->|->)\s*[+-]?[^:]+?\s*:\s*(.*)$/d.exec(line);
    if (m) {
      add(T, m.indices[1][0], m.indices[1][1], 'arrow', { opts: SEQ_ARROWS });
      addG(T, m, 2, 'text');
    }
    return T;
  };
  P.state = function (line) {
    const T = [];
    if (/^\s*(stateDiagram|direction|classDef|class\s|%%|\}|state\s+\S+\s*\{)/.test(line)) return T;
    if (one(T, line, /^\s*state\s+"([^"]*)"\s+as\s+\S+/d, { 1: 'text' })) return T;
    one(T, line, /:\s*([^:]+)$/d, { 1: 'text' });
    return T;
  };
  P.class = function (line) {
    const T = [];
    if (/^\s*(classDiagram|direction|%%|\}|class\s+\S+\s*\{?\s*$)/.test(line)) return T;
    if (/(--|\.\.|<\|)/.test(line)) {
      each(T, line, /"([^"]*)"/dg, { 1: 'text' });
      one(T, line, /:\s*([^:]+)$/d, { 1: 'text' });
      return T;
    }
    one(T, line, /^\s*(.+?)\s*$/d, { 1: 'text' });
    return T;
  };
  P.er = function (line) {
    const T = [];
    if (/^\s*(erDiagram|%%|\}|[\w-]+\s*\{\s*$)/.test(line)) return T;
    if (/[|}o]{1,2}(--|\.\.)[|{o]{1,2}/.test(line)) { one(T, line, /:\s*(.+)$/d, { 1: 'text' }); return T; }
    one(T, line, /^\s*(.+?)\s*$/d, { 1: 'text' });
    return T;
  };
  P.gantt = function (line) {
    const T = [];
    if (/^\s*(gantt|dateFormat|axisFormat|excludes|includes|todayMarker|tickInterval|weekday|%%)/.test(line)) return T;
    if (one(T, line, TITLE, { 1: 'text' })) return T;
    one(T, line, /^\s*([^:]+?)\s*:/d, { 1: 'text' });
    return T;
  };
  P.timeline = function (line) {
    const T = [];
    if (/^\s*(timeline|%%)/.test(line)) return T;
    if (one(T, line, TITLE, { 1: 'text' })) return T;
    let pos = 0;
    for (const part of line.split(':')) {
      const s = pos, e = pos + part.length;
      let a = s, b = e;
      while (a < b && /\s/.test(line[a])) a++;
      while (b > a && /\s/.test(line[b - 1])) b--;
      if (b > a) add(T, a, b, 'text');
      pos = e + 1;
    }
    return T;
  };
  P.journey = function (line) {
    const T = [];
    if (/^\s*(journey|%%)/.test(line)) return T;
    if (one(T, line, TITLE, { 1: 'text' })) return T;
    one(T, line, /^\s*([^:]+?)\s*:\s*(\d+)\s*:\s*(.+?)\s*$/d, { 1: 'text', 2: 'num', 3: 'text' });
    return T;
  };
  P.pie = function (line) {
    const T = [];
    if (one(T, line, /^\s*pie(?:\s+showData)?\s+title\s+(.+)$/d, { 1: 'text' })) return T;
    if (/^\s*(pie|%%)/.test(line)) return T;
    if (one(T, line, TITLE, { 1: 'text' })) return T;
    one(T, line, /^\s*"([^"]*)"\s*:\s*([\d.]+)/d, { 1: 'text', 2: 'num' });
    return T;
  };
  P.xychart = function (line) {
    const T = [];
    if (/^\s*(xychart|%%)/.test(line)) return T;
    if (one(T, line, /^\s*title\s+(.+)$/d, { 1: 'text' })) return T;
    const ax = /^\s*x-axis\s*\[(.*)\]\s*$/d.exec(line);
    if (ax) { listItems(T, line, ax.indices[1][0], ax.indices[1][1], 'text'); return T; }
    if (one(T, line, /^\s*[xy]-axis\s+("[^"]*"|\S+)\s+(-?[\d.]+)\s*-->\s*(-?[\d.]+)/d, { 1: 'text', 2: 'num', 3: 'num' })) return T;
    if (one(T, line, /^\s*[xy]-axis\s+(-?[\d.]+)\s*-->\s*(-?[\d.]+)/d, { 1: 'num', 2: 'num' })) return T;
    if (one(T, line, /^\s*[xy]-axis\s+("[^"]*"|.+?)\s*$/d, { 1: 'text' })) return T;
    const ser = /^\s*(?:bar|line)\s*(?:"[^"]*"\s*)?\[(.*)\]\s*$/d.exec(line);
    if (ser) listItems(T, line, ser.indices[1][0], ser.indices[1][1], 'num');
    return T;
  };
  function listItems(T, line, s, e, t) {
    let i = s;
    while (i < e) {
      while (i < e && /[\s,]/.test(line[i])) i++;
      if (i >= e) break;
      let j;
      if (line[i] === '"') { j = line.indexOf('"', i + 1); j = j < 0 ? e : j + 1; }
      else { j = i; while (j < e && line[j] !== ',') j++; }
      let a = i, b = j;
      while (b > a && /\s/.test(line[b - 1])) b--;
      let quoted = false;
      if (line[a] === '"' && line[b - 1] === '"' && b - a >= 2) { a++; b--; quoted = true; }
      add(T, a, b, t, { quoted });
      i = j + 1;
    }
  }
  P.quadrant = function (line) {
    const T = [];
    if (/^\s*(quadrantChart|%%|classDef)/.test(line)) return T;
    if (one(T, line, TITLE, { 1: 'text' })) return T;
    if (one(T, line, /^\s*[xy]-axis\s+(.+?)\s+-->\s+(.+?)\s*$/d, { 1: 'text', 2: 'text' })) return T;
    if (one(T, line, /^\s*[xy]-axis\s+(.+?)\s*$/d, { 1: 'text' })) return T;
    if (one(T, line, /^\s*quadrant-[1-4]\s+(.+)$/d, { 1: 'text' })) return T;
    one(T, line, /^\s*(.+?)\s*:\s*\[\s*([\d.]+)\s*,\s*([\d.]+)\s*\]/d, { 1: 'text', 2: 'num', 3: 'num' });
    return T;
  };
  P.sankey = function (line) {
    const T = [];
    if (/^\s*(sankey|%%)/.test(line) || !line.includes(',')) return T;
    const cells = [];
    let i = 0;
    while (i <= line.length) {
      let j, a = i, b;
      if (line[i] === '"') { j = line.indexOf('"', i + 1); j = j < 0 ? line.length : j + 1; b = j; }
      else { j = line.indexOf(',', i); if (j < 0) j = line.length; b = j; }
      cells.push([a, b]);
      if (line[j] === ',') i = j + 1; else break;
      if (j >= line.length) break;
    }
    cells.forEach(([a, b], k) => {
      let quoted = false;
      if (line[a] === '"' && line[b - 1] === '"' && b - a >= 2) { a++; b--; quoted = true; }
      add(T, a, b, k === cells.length - 1 ? 'num' : 'text', { quoted });
    });
    return T;
  };
  P.git = function (line) {
    const T = [];
    each(T, line, /"([^"]*)"/dg, { 1: 'text' });
    return T;
  };
  P.architecture = function (line) {
    const T = [];
    each(T, line, /\[([^\]]*)\]/dg, { 1: 'text' });
    return T;
  };
  P.generic = function (line) {
    const T = [];
    if (/^\s*%%/.test(line)) return T;
    if (one(T, line, TITLE, { 1: 'text' })) return T;
    each(T, line, /"([^"]*)"/dg, { 1: 'text' });
    each(T, line, /\[([^\]"]*)\]/dg, { 1: 'text' });
    return T;
  };

  function detectKind(code) {
    const first = (code.split('\n').find(l => l.trim() && !l.trim().startsWith('%%')) || '').trim();
    const map = [
      [/^(flowchart|graph)\b/, 'flowchart'], [/^sequenceDiagram/, 'sequence'], [/^classDiagram/, 'class'],
      [/^stateDiagram/, 'state'], [/^erDiagram/, 'er'], [/^gantt/, 'gantt'], [/^pie\b/, 'pie'],
      [/^mindmap/, 'mindmap'], [/^timeline/, 'timeline'], [/^journey/, 'journey'], [/^quadrantChart/, 'quadrant'],
      [/^xychart/, 'xychart'], [/^sankey/, 'sankey'], [/^gitGraph/, 'git'], [/^block/, 'block'],
      [/^kanban/, 'kanban'], [/^architecture/, 'architecture']
    ];
    for (const [re, k] of map) if (re.test(first)) return k;
    return 'generic';
  }

  function parse(code) {
    const kind = detectKind(code);
    const fn = P[kind] || P.generic;
    const out = [];
    let off = 0;
    code.split('\n').forEach((line, i) => {
      if (line.trim()) {
        let T = [];
        try { T = fn(line); } catch (e) { T = []; }
        T.sort((a, b) => a.s - b.s);
        const tokens = T.map(t => Object.assign({}, t, { s: t.s + off, e: t.e + off, v: line.slice(t.s, t.e) }));
        const indent = (line.match(/^\s*/) || [''])[0].length;
        out.push({ i, raw: line, start: off, indent, tokens });
      }
      off += line.length + 1;
    });
    return { kind, lines: out };
  }

  // Make a label safe to write back where it came from.
  function encode(value, tok, kind) {
    let v = String(value).replace(/\r?\n/g, ' ');
    if (tok.t === 'num') return v.replace(/[^\d.\-]/g, '') || '0';
    if (tok.t === 'arrow') return v;
    if (tok.quoted) return v.replace(/"/g, "'");
    const risky = /[()\[\]{}|<>"#;]/;
    if ((tok.shape || kind === 'flowchart') && risky.test(v)) return '"' + v.replace(/"/g, "'") + '"';
    if (kind === 'timeline' || kind === 'journey' || kind === 'gantt' || kind === 'quadrant') v = v.replace(/:/g, ' -');
    if (kind === 'sankey' && v.includes(',')) return '"' + v.replace(/"/g, "'") + '"';
    return v;
  }

  // ---------- quick add actions ----------
  function lines(code) { return code.replace(/\s+$/, '').split('\n'); }
  function append(code, line) { return lines(code).concat(line).join('\n') + '\n'; }
  function nextId(code, prefix) {
    let n = 1;
    while (new RegExp('\\b' + prefix + n + '\\b').test(code)) n++;
    return prefix + n;
  }
  function lastFlowNode(code) {
    const ls = lines(code);
    for (let i = ls.length - 1; i >= 0; i--) {
      const l = ls[i];
      if (/^\s*(flowchart|graph|subgraph|end\b|direction|classDef|class\s|style|linkStyle|%%)/.test(l)) continue;
      const ids = [...l.matchAll(/(?:^|[\s>|&-])([A-Za-z_][\w]*)(?=\s*(?:[\[\(\{>]|-->|---|-\.|==|&|$|\s))/g)].map(m => m[1]);
      const real = ids.filter(x => !['o', 'x'].includes(x));
      if (real.length) return real[real.length - 1];
    }
    return null;
  }
  function indentOf(code, re) {
    const l = lines(code).find(x => re.test(x));
    return l ? (l.match(/^\s*/) || [''])[0] : '    ';
  }

  const Q = {
    flowchart: [
      { label: '+ Step', run: c => { const a = lastFlowNode(c), id = nextId(c, 'N'); return append(c, a ? `    ${a} --> ${id}[New step]` : `    ${id}[New step]`); } },
      { label: '+ Decision', run: c => { const a = lastFlowNode(c), id = nextId(c, 'Q'); return append(c, a ? `    ${a} --> ${id}{Question?}` : `    ${id}{Question?}`); } },
      { label: '+ Link', run: c => { const a = lastFlowNode(c) || 'A'; return append(c, `    ${a} -->|label| ${a}`); } },
      { label: '+ Group', run: c => { const id = nextId(c, 'G'); return append(c, `    subgraph ${id} [New group]\n      ${id}a[Item]\n    end`); } }
    ],
    sequence: [
      { label: '+ Message', run: c => { const ps = [...c.matchAll(/^\s*(?:participant|actor)\s+(\S+)/gm)].map(m => m[1]); const a = ps[0] || 'A', b = ps[1] || 'B'; return append(c, `    ${a}->>${b}: New message`); } },
      { label: '+ Reply', run: c => { const ps = [...c.matchAll(/^\s*(?:participant|actor)\s+(\S+)/gm)].map(m => m[1]); const a = ps[0] || 'A', b = ps[1] || 'B'; return append(c, `    ${b}-->>${a}: Reply`); } },
      { label: '+ Note', run: c => { const ps = [...c.matchAll(/^\s*(?:participant|actor)\s+(\S+)/gm)].map(m => m[1]); return append(c, `    Note over ${ps[0] || 'A'}: A note`); } }
    ],
    mindmap: [
      { label: '+ Branch', run: c => { const ls = lines(c); const rootIndent = (ls[1] || '  ').match(/^\s*/)[0]; return append(c, rootIndent + '  New branch'); } },
      { label: '+ Sub-point', run: c => { const ls = lines(c); const last = ls[ls.length - 1]; return append(c, last.match(/^\s*/)[0] + '  New point'); } },
      { label: '+ Sibling', run: c => { const ls = lines(c); const last = ls[ls.length - 1]; return append(c, last.match(/^\s*/)[0] + 'New point'); } }
    ],
    timeline: [
      { label: '+ Period', run: c => append(c, indentOf(c, /:/) + 'New period : New event') },
      { label: '+ Section', run: c => append(c, '    section New phase\n      Later : Event') }
    ],
    gantt: [
      { label: '+ Task', run: c => append(c, indentOf(c, /:\s*\w/) + 'New task :3d') },
      { label: '+ Section', run: c => append(c, '    section New section\n      Task :2d') }
    ],
    journey: [
      { label: '+ Step', run: c => { const who = (/:\s*\d\s*:\s*([^,\n]+)/.exec(c) || [, 'Me'])[1].trim(); return append(c, indentOf(c, /:\s*\d\s*:/) + `New step: 3: ${who}`); } },
      { label: '+ Section', run: c => append(c, '    section New stage\n      Step: 3: Me') }
    ],
    kanban: [
      { label: '+ Card', run: c => append(c, `    ${nextId(c, 'k')}[New task]`) },
      { label: '+ Column', run: c => append(c, `  ${nextId(c, 'col')}[New column]\n    ${nextId(c, 'k')}[Task]`) }
    ],
    pie: [{ label: '+ Slice', run: c => append(c, '    "New slice" : 10') }],
    quadrant: [{ label: '+ Point', run: c => append(c, '    New item: [0.5, 0.5]') }],
    sankey: [{ label: '+ Flow', run: c => append(c, 'Source,Target,10') }],
    state: [{ label: '+ Transition', run: c => { const st = [...c.matchAll(/-->\s*(\w+)/g)].map(m => m[1]).filter(x => x !== '*'); const a = st[st.length - 1] || 'Idle'; return append(c, `    ${a} --> NewState : event`); } }],
    git: [
      { label: '+ Commit', run: c => append(c, '    commit id: "New commit"') },
      { label: '+ Branch', run: c => { const b = nextId(c, 'feature'); return append(c, `    branch ${b}\n    checkout ${b}\n    commit id: "Work on ${b}"`); } }
    ],
    xychart: [{
      label: '+ Category', run: c => c.split('\n').map(l => {
        if (/^\s*x-axis\s*\[/.test(l)) return l.replace(/\]\s*$/, ', "New"]');
        if (/^\s*(bar|line)\b.*\[/.test(l)) return l.replace(/\]\s*$/, ', 10]');
        return l;
      }).join('\n')
    }],
    class: [{ label: '+ Class', run: c => append(c, `    class ${nextId(c, 'Thing')} {\n      +String name\n      +doSomething()\n    }`) }],
    er: [{ label: '+ Entity', run: c => append(c, `    ${nextId(c, 'ENTITY')} {\n      string name\n    }`) }],
    architecture: [{ label: '+ Service', run: c => append(c, `    service ${nextId(c, 'svc')}(server)[New service]`) }],
    block: [{ label: '+ Block', run: c => append(c, `  ${nextId(c, 'b')}["New block"]`) }]
  };

  // Describe a line for the block header.
  function describe(kind, line) {
    const t = line.raw.trim();
    const k = t.split(/\s+/)[0];
    if (/^(title|section|subgraph|participant|actor|Note|loop|alt|else|opt|x-axis|y-axis|bar|line|columns|class|state|commit|branch|checkout|merge|service|group|quadrant-[1-4])$/.test(k)) return k;
    if (kind === 'flowchart') return /--|==|-\.|~~~/.test(line.raw) ? 'link' : 'node';
    if (kind === 'sequence') return 'message';
    if (kind === 'pie') return 'slice';
    if (kind === 'timeline') return 'period';
    if (kind === 'gantt') return 'task';
    if (kind === 'journey') return 'step';
    if (kind === 'mindmap') return 'level ' + Math.max(0, Math.round((line.indent - 2) / 2));
    if (kind === 'quadrant') return 'point';
    if (kind === 'sankey') return 'flow';
    if (kind === 'kanban') return line.indent <= 2 ? 'column' : 'card';
    return 'line';
  }

  window.S3Blocks = { parse, encode, detectKind, quickAdds: k => Q[k] || [], describe };
})();
