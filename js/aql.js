/*
 * Tony QC — ISO 2859-1 (ANSI/ASQ Z1.4) single sampling, normal inspection.
 * Table 1 (sample size code letters) + Table 2-A (master table), arrows resolved.
 */
(function (root) {
  'use strict';

  var LEVELS = ['S-1', 'S-2', 'S-3', 'S-4', 'I', 'II', 'III'];

  // [maxLot, letters for S-1, S-2, S-3, S-4, I, II, III]
  var TABLE1 = [
    [8,        'AAAAAAB'],
    [15,       'AAAAABC'],
    [25,       'AABBBCD'],
    [50,       'ABBCCDE'],
    [90,       'BBCCCEF'],
    [150,      'BBCDDFG'],
    [280,      'BCDEEGH'],
    [500,      'BCDEFHJ'],
    [1200,     'CCEFGJK'],
    [3200,     'CDEGHKL'],
    [10000,    'CDFGJLM'],
    [35000,    'CDFHKMN'],
    [150000,   'DEGJLNP'],
    [500000,   'DEGJMPQ'],
    [Infinity, 'DEHKNQR']
  ];

  var LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'J', 'K', 'L', 'M', 'N', 'P', 'Q', 'R'];
  var SAMPLE = [2, 3, 5, 8, 13, 20, 32, 50, 80, 125, 200, 315, 500, 800, 1250, 2000];
  var AQLS = [0.065, 0.1, 0.15, 0.25, 0.4, 0.65, 1.0, 1.5, 2.5, 4.0, 6.5, 10];

  // Table 2-A has a diagonal structure: the cell depends only on (letterIndex + aqlIndex).
  // d = 10 -> Ac 0, 11 -> up arrow, 12 -> down arrow, 13.. -> Ac 1,2,3,5,7,10,14,21
  var AC_BY_D = { 10: 0, 13: 1, 14: 2, 15: 3, 16: 5, 17: 7, 18: 10, 19: 14, 20: 21 };

  function codeLetter(lotSize, level) {
    var col = LEVELS.indexOf(level || 'II');
    if (col < 0) throw new Error('Unknown inspection level: ' + level);
    lotSize = Math.floor(Number(lotSize));
    if (!(lotSize >= 2)) throw new Error('Lot size must be at least 2');
    for (var r = 0; r < TABLE1.length; r++) {
      if (lotSize <= TABLE1[r][0]) return TABLE1[r][1].charAt(col);
    }
  }

  function cell(i, j) {
    var d = i + j;
    if (d < 10) return 'down';
    if (d > 20) return 'up';
    if (d === 11) return 'up';
    if (d === 12) return 'down';
    return AC_BY_D[d];
  }

  /**
   * Plan for one AQL. Returns {letter, n, ac, re, aql, arrow}.
   * aql = 0 (or 'critical-0') means zero tolerance: Ac 0 / Re 1 at the code-letter sample size.
   */
  function plan(lotSize, level, aql) {
    var letter = codeLetter(lotSize, level);
    var i = LETTERS.indexOf(letter);
    var lot = Math.floor(Number(lotSize));
    if (!aql || Number(aql) === 0) {
      var n0 = Math.min(SAMPLE[i], lot);
      return { letter: letter, n: n0, ac: 0, re: 1, aql: 0, arrow: false, full: n0 >= lot };
    }
    var j = AQLS.indexOf(Number(aql));
    if (j < 0) throw new Error('Unsupported AQL: ' + aql);
    var arrow = false;
    var c = cell(i, j);
    var guard = 0;
    while (typeof c !== 'number' && guard++ < 40) {
      arrow = true;
      if (c === 'down') i = Math.min(i + 1, LETTERS.length - 1);
      else if (i === 0) { c = 'down'; continue; }   // no row above A
      else i = i - 1;
      c = cell(i, j);
    }
    var n = SAMPLE[i];
    var full = n >= lot;
    if (full) n = lot; // 100% inspection when the sample would exceed the lot
    return { letter: LETTERS[i], n: n, ac: c, re: c + 1, aql: Number(aql), arrow: arrow, full: full };
  }

  /**
   * Full inspection plan for critical / major / minor.
   * Inspection sample = the largest sample needed among the three classes.
   */
  function inspectionPlan(lotSize, level, aqls) {
    aqls = aqls || {};
    var p = {
      critical: plan(lotSize, level, aqls.critical == null ? 0 : aqls.critical),
      major: plan(lotSize, level, aqls.major == null ? 2.5 : aqls.major),
      minor: plan(lotSize, level, aqls.minor == null ? 4.0 : aqls.minor)
    };
    p.letter = codeLetter(lotSize, level);
    p.sampleSize = Math.max(p.critical.n, p.major.n, p.minor.n);
    return p;
  }

  /** counts = {critical, major, minor}; returns {result:'pass'|'fail', byClass:{...}} */
  function judge(planObj, counts) {
    var byClass = {};
    var fail = false;
    ['critical', 'major', 'minor'].forEach(function (k) {
      var found = Number((counts && counts[k]) || 0);
      var ok = found <= planObj[k].ac;
      byClass[k] = { found: found, ac: planObj[k].ac, re: planObj[k].re, ok: ok };
      if (!ok) fail = true;
    });
    return { result: fail ? 'fail' : 'pass', byClass: byClass };
  }

  var api = {
    LEVELS: LEVELS, LETTERS: LETTERS, SAMPLE: SAMPLE, AQLS: AQLS,
    codeLetter: codeLetter, plan: plan, inspectionPlan: inspectionPlan, judge: judge
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.AQL = api;
})(this);
