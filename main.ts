    import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
    import { join } from 'node:path';
    
    const FACES = 'URFDLB';
    
    const BASIC = [
      {
        cp: [3, 0, 1, 2, 4, 5, 6, 7], co: [0, 0, 0, 0, 0, 0, 0, 0],
        ep: [3, 0, 1, 2, 4, 5, 6, 7, 8, 9, 10, 11], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
      },
      {
        cp: [4, 1, 2, 0, 7, 5, 6, 3], co: [2, 0, 0, 1, 1, 0, 0, 2],
        ep: [8, 1, 2, 3, 11, 5, 6, 7, 4, 9, 10, 0], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
      },
      {
        cp: [1, 5, 2, 3, 0, 4, 6, 7], co: [1, 2, 0, 0, 2, 1, 0, 0],
        ep: [0, 9, 2, 3, 4, 8, 6, 7, 1, 5, 10, 11], eo: [0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0]
      },
      {
        cp: [0, 1, 2, 3, 5, 6, 7, 4], co: [0, 0, 0, 0, 0, 0, 0, 0],
        ep: [0, 1, 2, 3, 5, 6, 7, 4, 8, 9, 10, 11], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
      },
      {
        cp: [0, 2, 6, 3, 4, 1, 5, 7], co: [0, 1, 2, 0, 0, 2, 1, 0],
        ep: [0, 1, 10, 3, 4, 5, 9, 7, 8, 2, 6, 11], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
      },
      {
        cp: [0, 1, 3, 7, 4, 5, 2, 6], co: [0, 0, 1, 2, 0, 0, 2, 1],
        ep: [0, 1, 2, 11, 4, 5, 6, 10, 8, 9, 3, 7], eo: [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1]
      },
    ];
    
    const _f = (face, n) => 9 * FACES.indexOf(face) + n - 1;
    const CF = [
      [_f('U', 9), _f('R', 1), _f('F', 3)], [_f('U', 7), _f('F', 1), _f('L', 3)],
      [_f('U', 1), _f('L', 1), _f('B', 3)], [_f('U', 3), _f('B', 1), _f('R', 3)],
      [_f('D', 3), _f('F', 9), _f('R', 7)], [_f('D', 1), _f('L', 9), _f('F', 7)],
      [_f('D', 7), _f('B', 9), _f('L', 7)], [_f('D', 9), _f('R', 9), _f('B', 7)],
    ];
    const EF = [
      [_f('U', 6), _f('R', 2)], [_f('U', 8), _f('F', 2)], [_f('U', 4), _f('L', 2)], [_f('U', 2), _f('B', 2)],
      [_f('D', 6), _f('R', 8)], [_f('D', 2), _f('F', 8)], [_f('D', 4), _f('L', 8)], [_f('D', 8), _f('B', 8)],
      [_f('F', 6), _f('R', 4)], [_f('F', 4), _f('L', 6)], [_f('B', 6), _f('L', 4)], [_f('B', 4), _f('R', 6)],
    ];
    const CC = ['URF', 'UFL', 'ULB', 'UBR', 'DFR', 'DLF', 'DBL', 'DRB'];
    const EC = ['UR', 'UF', 'UL', 'UB', 'DR', 'DF', 'DL', 'DB', 'FR', 'FL', 'BL', 'BR'];
    
    class Cube {
      constructor() {
        this.cp = [0, 1, 2, 3, 4, 5, 6, 7];
        this.co = [0, 0, 0, 0, 0, 0, 0, 0];
        this.ep = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
        this.eo = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
      }
    
      applyBasic(b) {
        const cp = new Array(8), co = new Array(8);
        const ep = new Array(12), eo = new Array(12);
        for (let i = 0; i < 8; i++) {
          const s = b.cp[i];
          cp[i] = this.cp[s];
          co[i] = (this.co[s] + b.co[i]) % 3;
        }
        for (let i = 0; i < 12; i++) {
          const s = b.ep[i];
          ep[i] = this.ep[s];
          eo[i] = (this.eo[s] + b.eo[i]) % 2;
        }
        this.cp = cp; this.co = co; this.ep = ep; this.eo = eo;
        return this;
      }
    
      turn(m) {
        const b = BASIC[(m / 3) | 0];
        for (let k = 0; k <= m % 3; k++) this.applyBasic(b);
        return this;
      }
    
      isSolved() {
        for (let i = 0; i < 8; i++) if (this.cp[i] !== i || this.co[i] !== 0) return false;
        for (let i = 0; i < 12; i++) if (this.ep[i] !== i || this.eo[i] !== 0) return false;
        return true;
      }
    
      static fromFacelets(s) {
        if (typeof s !== 'string' || !/^[URFDLB]{54}$/.test(s)) return null;
        for (let i = 0; i < 6; i++) if (s[9 * i + 4] !== FACES[i]) return null;
        const c = new Cube();
        const seenC = new Set(), seenE = new Set();
    
        for (let i = 0; i < 8; i++) {
          let ori = 0;
          while (ori < 3 && s[CF[i][ori]] !== 'U' && s[CF[i][ori]] !== 'D') ori++;
          if (ori === 3) return null;
          const j = CC.findIndex(cc =>
            cc[0] === s[CF[i][ori]] &&
            cc[1] === s[CF[i][(ori + 1) % 3]] &&
            cc[2] === s[CF[i][(ori + 2) % 3]]
          );
          if (j < 0 || seenC.has(j)) return null;
          seenC.add(j); c.cp[i] = j; c.co[i] = ori;
        }
        for (let i = 0; i < 12; i++) {
          const a = s[EF[i][0]], b = s[EF[i][1]];
          let j = EC.findIndex(ec => ec[0] === a && ec[1] === b);
          let o = 0;
          if (j < 0) {
            j = EC.findIndex(ec => ec[0] === b && ec[1] === a);
            o = 1;
          }
          if (j < 0 || seenE.has(j)) return null;
          seenE.add(j); c.ep[i] = j; c.eo[i] = o;
        }
        return c;
      }
    }
    
    const inverseMove = m => m - m % 3 + (2 - m % 3);
    const moveName = m => FACES[(m / 3) | 0] + ['', '2', "'"][m % 3];
    
    const Cnk = (n, k) => {
      if (n < k) return 0;
      if (k > n / 2) k = n - k;
      let s = 1;
      for (let i = n, j = 1; i !== n - k; i--, j++) {
        s *= i; s /= j;
      }
      return s;
    };
    
    const fact = n => {
      let r = 1;
      for (let i = 2; i <= n; i++) r *= i;
      return r;
    };
    
    function permIndex(corners, start, end, fromEnd) {
      const nOur = end - start, maxB = fact(nOur + 1);
      const nAll = corners ? 7 : 11, name = corners ? 'cp' : 'ep';
      const our = new Array(nOur + 1).fill(0);
      const rotL = (l, r) => {
        const t = our[l];
        for (let i = l; i < r; i++) our[i] = our[i + 1];
        our[r] = t;
      };
      const rotR = (l, r) => {
        const t = our[r];
        for (let i = r; i > l; i--) our[i] = our[i - 1];
        our[l] = t;
      };
    
      return {
        set(cube, index) {
          for (let i = 0; i <= nOur; i++) our[i] = i + start;
          let b = index % maxB, a = (index / maxB) | 0;
          const perm = cube[name];
          for (let i = 0; i <= nAll; i++) perm[i] = -1;
          for (let j = 1; j <= nOur; j++) {
            let k = b % (j + 1);
            b = (b / (j + 1)) | 0;
            while (k-- > 0) rotR(0, j);
          }
          let x = nOur;
          if (fromEnd) {
            for (let j = 0; j <= nAll; j++) {
              const c = Cnk(nAll - j, x + 1);
              if (a - c >= 0) { perm[j] = our[nOur - x]; a -= c; x--; }
            }
          } else {
            for (let j = nAll; j >= 0; j--) {
              const c = Cnk(j, x + 1);
              if (a - c >= 0) { perm[j] = our[x]; a -= c; x--; }
            }
          }
          return cube;
        },
    
        get(cube) {
          const perm = cube[name];
          for (let i = 0; i <= nOur; i++) our[i] = -1;
          let a = 0, b = 0, x = 0;
          if (fromEnd) {
            for (let j = nAll; j >= 0; j--) {
              if (start <= perm[j] && perm[j] <= end) {
                a += Cnk(nAll - j, x + 1); our[nOur - x] = perm[j]; x++;
              }
            }
          } else {
            for (let j = 0; j <= nAll; j++) {
              if (start <= perm[j] && perm[j] <= end) {
                a += Cnk(j, x + 1); our[x] = perm[j]; x++;
              }
            }
          }
          for (let j = nOur; j >= 0; j--) {
            let k = 0;
            while (our[j] !== start + j) { rotL(0, j); k++; }
            b = (j + 1) * b + k;
          }
          return a * maxB + b;
        },
      };
    }
    
    const COORD = {
      twist: {
        set(c, v) {
          let p = 0;
          for (let i = 6; i >= 0; i--) {
            c.co[i] = v % 3; p += c.co[i]; v = (v / 3) | 0;
          }
          c.co[7] = (3 - (p % 3)) % 3;
          return c;
        },
        get(c) {
          let v = 0;
          for (let i = 0; i <= 6; i++) v = 3 * v + c.co[i];
          return v;
        },
      },
      flip: {
        set(c, v) {
          let p = 0;
          for (let i = 10; i >= 0; i--) {
            c.eo[i] = v % 2; p += c.eo[i]; v = (v / 2) | 0;
          }
          c.eo[11] = (2 - (p % 2)) % 2;
          return c;
        },
        get(c) {
          let v = 0;
          for (let i = 0; i <= 10; i++) v = 2 * v + c.eo[i];
          return v;
        },
      },
      URFtoDLF: permIndex(true, 0, 5),
      URtoUL: permIndex(false, 0, 2),
      UBtoDF: permIndex(false, 3, 5),
      URtoDF: permIndex(false, 0, 5),
      FRtoBR: permIndex(false, 8, 11, true),
    };
    
    const cornerParity = c => {
      let s = 0;
      for (let i = 7; i >= 1; i--)
        for (let j = i - 1; j >= 0; j--)
          if (c.cp[j] > c.cp[i]) s++;
      return s % 2;
    };
    
    const N_TWIST = 2187, N_FLIP = 2048, N_FRtoBR = 11880, N_SLICE = 495;
    const N_URFtoDLF = 20160, N_URtoDF = 20160, N_URtoUL = 1320, N_UBtoDF = 1320;
    const N_MERGE = 336;
    
    const PARITY_MOVE = [
      [1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1],
      [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0],
    ];
    
    const MOVES2 = [0, 1, 2, 4, 7, 9, 10, 11, 13, 16];
    const IN_MOVES2 = new Uint8Array(18);
    for (const m of MOVES2) IN_MOVES2[m] = 1;
    
    const NEXT1 = [], NEXT2 = [];
    const MOVE_FACE = Uint8Array.from({ length: 18 }, (_, m) => (m / 3) | 0);
    for (let last = 0; last < 7; last++) {
      const allowed = m => last === 6 || (MOVE_FACE[m] !== last && MOVE_FACE[m] !== last - 3);
      NEXT1.push(Array.from({ length: 18 }, (_, m) => m).filter(allowed));
      NEXT2.push(MOVES2.filter(allowed));
    }
    
    const T = {};
    
    function buildMoveTable(isCorner, coord, size) {
      const tab = new Int32Array(size * 18);
      const cube = new Cube();
      const apply = isCorner
        ? (c, b) => {
            const cp = new Array(8), co = new Array(8);
            for (let i = 0; i < 8; i++) {
              const s = b.cp[i];
              cp[i] = c.cp[s]; co[i] = (c.co[s] + b.co[i]) % 3;
            }
            c.cp = cp; c.co = co;
          }
        : (c, b) => {
            const ep = new Array(12), eo = new Array(12);
            for (let i = 0; i < 12; i++) {
              const s = b.ep[i];
              ep[i] = c.ep[s]; eo[i] = (c.eo[s] + b.eo[i]) % 2;
            }
            c.ep = ep; c.eo = eo;
          };
    
      for (let i = 0; i < size; i++) {
        coord.set(cube, i);
        for (let j = 0; j < 6; j++) {
          for (let k = 0; k < 3; k++) {
            apply(cube, BASIC[j]);
            tab[i * 18 + j * 3 + k] = coord.get(cube);
          }
          apply(cube, BASIC[j]);
        }
      }
      return tab;
    }
    
    function projection(a, b, width, moves) {
      const size = a.length / 18 * width;
      const distance = new Uint8Array(size).fill(255);
      const lower = new Int32Array(size), level = new Int32Array(size);
      const queue = new Uint32Array(size);
      distance[0] = 0;
      let tail = 1;
    
      for (let h = 0; h < tail; h++) {
        const id = queue[h], d = distance[id];
        const x = ((id / width) | 0) * 18, y = (id % width) * 18;
        let down = 0, flat = 0;
        for (const m of moves) {
          const n = a[x + m] * width + b[y + m], v = distance[n];
          if (v === 255) {
            distance[n] = d + 1;
            queue[tail++] = n;
          } else if (v < d) {
            down |= 1 << m;
          } else if (v === d) {
            flat |= 1 << m;
          }
        }
        lower[id] = down;
        level[id] = down | flat;
      }
      return { distance, lower, level };
    }
    
    function usable(table, id, left) {
      const slack = left - table.distance[id];
      if (slack === 0) return table.lower[id];
      if (slack === 1) return table.level[id];
      return slack > 1 ? 0x3ffff : 0;
    }
    
    const moveMask = row => row.reduce((bits, m) => bits | (1 << m), 0);
    const allowed1 = NEXT1.map(moveMask), allowed2 = NEXT2.map(moveMask);
    
    function initTables() {
      if (T.ready) return;
      T.twist = buildMoveTable(true, COORD.twist, N_TWIST);
      T.flip = buildMoveTable(false, COORD.flip, N_FLIP);
      T.frtobr = buildMoveTable(false, COORD.FRtoBR, N_FRtoBR);
      T.urftodlf = buildMoveTable(true, COORD.URFtoDLF, N_URFtoDLF);
      T.urtodf = buildMoveTable(false, COORD.URtoDF, N_URtoDF);
      T.urtoul = buildMoveTable(false, COORD.URtoUL, N_URtoUL);
      T.ubtodf = buildMoveTable(false, COORD.UBtoDF, N_UBtoDF);
    
      T.merge = new Int32Array(N_MERGE * N_MERGE);
      const a = new Cube(), b = new Cube();
      for (let x = 0; x < N_MERGE; x++) {
        for (let y = 0; y < N_MERGE; y++) {
          COORD.URtoUL.set(a, x);
          COORD.UBtoDF.set(b, y);
          let v = 0;
          for (let i = 0; i < 8; i++) {
            if (a.ep[i] !== -1) {
              if (b.ep[i] !== -1) { v = -1; break; }
              b.ep[i] = a.ep[i];
            }
          }
          T.merge[x * N_MERGE + y] = v === -1 ? -1 : COORD.URtoDF.get(b);
        }
      }
    
      const all = Array.from({ length: 18 }, (_, m) => m);
      T.slice = Uint16Array.from({ length: 495 * 18 }, (_, i) =>
        (T.frtobr[((i / 18) | 0) * 24 * 18 + i % 18] / 24) | 0
      );
      T.tailMove = Uint8Array.from({ length: 48 * 18 }, (_, i) => {
        const m = i % 18, tail = (i / 18) | 0;
        return 2 * T.frtobr[(tail >> 1) * 18 + m] + PARITY_MOVE[tail & 1][m];
      });
    
      T.sliceFlip = projection(T.flip, T.slice, 495, all);
      T.sliceTwist = projection(T.twist, T.slice, 495, all);
      T.twistFlip = projection(T.twist, T.flip, 2048, all);
      T.p2df = projection(T.urtodf, T.tailMove, 48, MOVES2);
      T.p2cd = projection(T.urftodlf, T.tailMove, 48, MOVES2);
    
      function lastTurns(table) {
        const masks = new Int32Array(table.length / 18);
        for (const m of all) {
          if (!IN_MOVES2[m]) masks[table[inverseMove(m)]] |= 1 << m;
        }
        return masks;
      }
      T.lastFlip = lastTurns(T.flip);
      T.lastTwist = lastTurns(T.twist);
      T.lastSlice = lastTurns(T.slice);
    
      // For each exact remaining depth, record the legal first moves of
      // phase-one suffixes. The last move must be outside the phase-two set.
      T.suffix = [null];
      let previous = new Map([[0, 0]]);
      for (let depth = 1; depth <= 5; depth++) {
        const next = new Map();
        for (const [id, following] of previous) {
          const sl = id % 495, both = (id / 495) | 0;
          const fl = both & 2047, tw = both >>> 11;
          for (const m of all) {
            if (depth === 1 ? IN_MOVES2[m] : !(allowed1[MOVE_FACE[m]] & following)) continue;
            const back = inverseMove(m);
            const key = (T.twist[tw * 18 + back] * 2048 + T.flip[fl * 18 + back]) * 495
              + T.slice[sl * 18 + back];
            next.set(key, (next.get(key) ?? 0) | (1 << m));
          }
        }
    
        let size = 2;
        while (size < next.size * 2) size *= 2;
        const keys = new Uint32Array(size), bits = new Uint32Array(size);
        const hash = id => Math.imul(id ^ (id >>> 16), 0x9e3779b1) & (size - 1);
        for (const [id, mask] of next) {
          let slot = hash(id);
          while (bits[slot]) slot = (slot + 1) & (size - 1);
          keys[slot] = id;
          bits[slot] = mask;
        }
        T.suffix.push(id => {
          let slot = hash(id);
          while (bits[slot] && keys[slot] !== id) slot = (slot + 1) & (size - 1);
          return bits[slot];
        });
        previous = next;
      }
      T.ready = true;
    }
    
    function inverse(cube) {
      const result = new Cube();
      for (let i = 0; i < 8; i++) {
        result.cp[cube.cp[i]] = i;
        result.co[cube.cp[i]] = (3 - cube.co[i]) % 3;
      }
      for (let i = 0; i < 12; i++) {
        result.ep[cube.ep[i]] = i;
        result.eo[cube.ep[i]] = cube.eo[i];
      }
      return result;
    }
    
    function rotate(cube, faces) {
      const out = Array.from({ length: 54 }, (_, i) => FACES[(i / 9) | 0]);
      for (const [slots, labels, perm, ori] of [
        [CF, CC, cube.cp, cube.co], [EF, EC, cube.ep, cube.eo],
      ]) {
        const width = labels[0].length;
        for (let i = 0; i < slots.length; i++) {
          const mapped = Array.from(labels[i], ch => faces[FACES.indexOf(ch)]);
          const j = labels.findIndex(label => mapped.every(ch => label.includes(ch)));
          for (let k = 0; k < width; k++) {
            const face = labels[perm[i]][(k + width - ori[i]) % width];
            out[slots[j][labels[j].indexOf(mapped[k])]] = faces[FACES.indexOf(face)];
          }
        }
      }
      return Cube.fromFacelets(out.join(''));
    }
    
    function dist1(fl, tw, sl) {
      return Math.max(
        T.sliceFlip.distance[fl * N_SLICE + sl],
        T.sliceTwist.distance[tw * N_SLICE + sl],
        T.twistFlip.distance[tw * N_FLIP + fl]
      );
    }
    
    function makeSearch(cube, faces, inverted, backwards = false) {
      const flip0 = COORD.flip.get(cube), twist0 = COORD.twist.get(cube);
      const frtobr0 = COORD.FRtoBR.get(cube), slice0 = (frtobr0 / 24) | 0;
      const parity0 = cornerParity(cube), urftodlf0 = COORD.URFtoDLF.get(cube);
      const urtoul0 = COORD.URtoUL.get(cube), ubtodf0 = COORD.UBtoDF.get(cube);
      const path = new Int8Array(32);
      const unrotateMove = Uint8Array.from({ length: 18 }, (_, m) =>
        3 * faces.indexOf(FACES[MOVE_FACE[m]]) + m % 3
      );
    
      const { flip, twist, slice, frtobr, urtodf, urftodlf, urtoul, ubtodf, merge, p2df, p2cd } = T;
      const { tailMove, sliceFlip, sliceTwist, twistFlip } = T;
      const minDepth = dist1(flip0, twist0, slice0);
      let bestLen = 25, best = null, remaining = 0, stopped = false, first = false;
    
      const dist2 = (ud, uf, tail) => Math.max(
        p2df.distance[ud * 48 + tail],
        p2cd.distance[uf * 48 + tail]
      );
    
      function phase2(depth, togo, ud, uf, tail, last) {
        if (--remaining < 0) { stopped = true; return false; }
        if (togo === 0) return (ud | uf | tail) === 0;
    
        let mask = allowed2[last]
          & usable(p2df, ud * 48 + tail, togo)
          & usable(p2cd, uf * 48 + tail, togo);
        while (mask) {
          const m = 31 - Math.clz32(backwards ? mask : mask & -mask);
          mask ^= 1 << m;
          path[depth] = m;
          if (phase2(
            depth + 1, togo - 1,
            urtodf[ud * 18 + m], urftodlf[uf * 18 + m],
            tailMove[tail * 18 + m], MOVE_FACE[m]
          )) return true;
          if (stopped) return false;
        }
        return false;
      }
    
      function startPhase2(d1, last) {
        let uf = urftodlf0, fb = frtobr0, pa = parity0, ul = urtoul0, ub = ubtodf0;
        for (let i = 0; i < d1; i++) {
          const m = path[i];
          uf = urftodlf[uf * 18 + m];
          fb = frtobr[fb * 18 + m];
          pa = PARITY_MOVE[pa][m];
          ul = urtoul[ul * 18 + m];
          ub = ubtodf[ub * 18 + m];
        }
        const ud = merge[ul * N_MERGE + ub];
        for (let d2 = dist2(ud, uf, fb * 2 + pa); d1 + d2 < bestLen; d2++) {
          if (phase2(d1, d2, ud, uf, fb * 2 + pa, last)) {
            bestLen = d1 + d2;
            best = Array.from(path.subarray(0, bestLen), m => unrotateMove[m]);
            if (inverted) best = best.reverse().map(inverseMove);
            if (first) stopped = true;
            return;
          }
          if (stopped) return;
        }
      }
    
      function phase1(depth, togo, fl, tw, sl, last) {
        if (--remaining < 0) { stopped = true; return; }
        if (togo === 0) {
          startPhase2(depth, last);
          return;
        }
    
        let mask = togo === 1
          ? allowed1[last] & T.lastFlip[fl] & T.lastTwist[tw] & T.lastSlice[sl]
          : togo <= 5
            ? allowed1[last] & T.suffix[togo]((tw * 2048 + fl) * 495 + sl)
            : allowed1[last]
              & usable(sliceFlip, fl * 495 + sl, togo)
              & usable(sliceTwist, tw * 495 + sl, togo)
              & usable(twistFlip, tw * 2048 + fl, togo);
    
        while (mask) {
          const m = 31 - Math.clz32(backwards ? mask : mask & -mask);
          mask ^= 1 << m;
          path[depth] = m;
          phase1(
            depth + 1, togo - 1,
            flip[fl * 18 + m], twist[tw * 18 + m], slice[sl * 18 + m],
            MOVE_FACE[m]
          );
          if (stopped) return;
        }
      }
    
      function run(limit, bound, stopAtFirst = false) {
        remaining = limit;
        bestLen = bound;
        best = null;
        stopped = false;
        first = stopAtFirst;
        for (let d1 = minDepth; d1 < bestLen && !stopped; d1++) {
          phase1(0, d1, flip0, twist0, slice0, 6);
        }
        return best;
      }
    
      return { run, minDepth, unrotateMove, cube, faces, inverted };
    }
    
    const VARIANT_BUDGET = 1_950_000;
    const PREMOVE_BUDGET = 140_000;
    const ROOT_LIMIT = 85_000;
    const EXTRA_BATCH_LIMIT = 60_000_000;
    const ROTATIONS = [FACES, 'RFULBD', 'FURBDL'];
    
    function searchViews(cube) {
      const reversed = inverse(cube);
      const views = ROTATIONS.flatMap(faces => [
        makeSearch(faces === FACES ? cube : rotate(cube, faces), faces, false),
        makeSearch(faces === FACES ? reversed : rotate(reversed, faces), faces, true),
      ]);
      views.sort((a, b) => a.minDepth - b.minDepth);
      return views;
    }
    
    function solveCube(cube) {
      if (cube.isSolved()) return [];
      initTables();
      const views = searchViews(cube);
    
      let best = null;
      for (const view of views) {
        const candidate = view.run(VARIANT_BUDGET, best?.length ?? 23);
        if (candidate !== null) best = candidate;
        if (best !== null && best.length <= 14) return best;
      }
    
      if (best === null) {
        for (const view of views) {
          best = view.run(PREMOVE_BUDGET, 31, true);
          if (best !== null) break;
        }
      }
      if (best === null || best.length <= 17) return best;
    
      for (const view of views) {
        for (let m = 0; m < 18; m++) {
          if (IN_MOVES2[m]) continue;
          const premoved = new Cube().turn(m).applyBasic(view.cube);
          const candidate = makeSearch(premoved, view.faces, view.inverted)
            .run(PREMOVE_BUDGET, best.length - 1);
          if (candidate === null) continue;
    
          const mapped = view.unrotateMove[m];
          if (view.inverted) candidate.unshift(inverseMove(mapped));
          else candidate.push(mapped);
          best = candidate;
          if (best.length <= 17) return best;
        }
      }
      return best;
    }
    
    function improve(cube, best, rootBudget) {
      const views = searchViews(cube);
      for (const view of views) {
        const roots = Array.from({ length: 18 }, (_, m) => {
          const state = after(view.cube, m);
          const search = makeSearch(state, view.faces, view.inverted, true);
          return { m, search };
        });
        roots.sort((a, b) => a.search.minDepth - b.search.minDepth || b.m - a.m);
    
        for (const { m, search } of roots) {
          // run() has an exclusive length bound. Reserve one move for the root.
          const seq = search.run(rootBudget, best.length - 1);
          if (!seq) continue;
          const mapped = view.unrotateMove[m];
          if (view.inverted) seq.push(inverseMove(mapped));
          else seq.unshift(mapped);
          if (seq.length < best.length) best = shorten(seq);
          if (best.length <= 17) return best;
        }
      }
      return best;
    }
    
    const key = c => String.fromCharCode(...c.cp, ...c.co, ...c.ep, ...c.eo);
    const turns = Array.from({ length: 18 }, (_, m) => new Cube().turn(m));
    
    function after(c, m) {
      const out = new Cube();
      out.cp = c.cp; out.co = c.co; out.ep = c.ep; out.eo = c.eo;
      return out.applyBasic(turns[m]);
    }
    
    const shortPaths = new Map();
    
    function shorten(seq) {
      if (!seq || seq.length <= 14) return seq;
    
      if (!shortPaths.size) {
        const solved = new Cube();
        shortPaths.set(key(solved), []);
        let layer = [[solved, []]];
        for (let depth = 1; depth <= 3; depth++) {
          const next = [];
          for (const [state, path] of layer) {
            const last = path.length ? MOVE_FACE[path[path.length - 1]] : 6;
            for (const m of NEXT1[last]) {
              const child = after(state, m), id = key(child);
              if (shortPaths.has(id)) continue;
              const path2 = [...path, m];
              shortPaths.set(id, path2);
              next.push([child, path2]);
            }
          }
          layer = next;
        }
      }
    
      function match(state, room, suffix, last) {
        const known = shortPaths.get(key(state));
        if (known && known.length + suffix.length <= room)
          return known.concat(suffix.slice().reverse().map(inverseMove));
    
        if (suffix.length === 2 || suffix.length >= room) return null;
        for (const m of NEXT1[last]) {
          suffix.push(m);
          const hit = match(after(state, m), room, suffix, MOVE_FACE[m]);
          suffix.pop();
          if (hit) return hit;
        }
        return null;
      }
    
      restart: while (seq.length > 14) {
        for (let i = 0; i < seq.length; i++) {
          let state = new Cube();
          for (let j = i; j < Math.min(i + 8, seq.length); j++) {
            state = after(state, seq[j]);
            if (j === i) continue;
            const hit = match(state, j - i, [], 6);
            if (hit) {
              seq = [...seq.slice(0, i), ...hit, ...seq.slice(j + 1)];
              continue restart;
            }
          }
        }
        break;
      }
      return seq;
    }
    
    const input = process.env.MAKEFUN_INPUT_DIR ?? '/input';
    const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
    
    const cases = readdirSync(input).sort().map(id => {
      const cube = Cube.fromFacelets(readFileSync(join(input, id, 'cube.txt'), 'utf8').trim());
      const best = cube ? shorten(solveCube(cube)) : null;
      return { id, cube, best };
    });
    
    const hardCount = cases.filter(item => item.best && item.best.length >= 18).length;
    const rootBudget = Math.min(
      ROOT_LIMIT,
      Math.floor(EXTRA_BATCH_LIMIT / (108 * Math.max(1, hardCount)))
    );
    
    for (const { id, cube, best } of cases) {
      const moves = best && best.length >= 18 ? improve(cube, best, rootBudget) : best;
      mkdirSync(join(output, id), { recursive: true });
      writeFileSync(join(output, id, 'solution.txt'), (moves ?? []).map(moveName).join(' ') + '\n');
    }
