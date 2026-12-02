import { readdirSync, readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const faces = 'URFDLB';
const corners = 'URF UFL ULB UBR DFR DLF DBL DRB'.split(' ');
const edges = 'UR UF UL UB DR DF DL DB FR FL BL BR'.split(' ');
const cornerCells = [[8,9,20],[6,18,38],[0,36,47],[2,45,11],
  [29,26,15],[27,44,24],[33,53,42],[35,17,51]];
const edgeCells = [[5,10],[7,19],[3,37],[1,46],[32,16],[28,25],
  [30,43],[34,52],[23,12],[21,41],[50,39],[48,14]];
const range = (n: number) => Array.from({length:n}, (_,i) => i);
type Cube = { cp:number[], co:number[], ep:number[], eo:number[] };

const identity = (): Cube => ({
  cp:range(8), co:Array(8).fill(0), ep:range(12), eo:Array(12).fill(0)
});

function compose(a:Cube, b:Cube):Cube {
  return {
    cp:b.cp.map(i=>a.cp[i]), co:b.cp.map((i,j)=>(a.co[i]+b.co[j])%3),
    ep:b.ep.map(i=>a.ep[i]), eo:b.ep.map((i,j)=>a.eo[i]^b.eo[j])
  };
}

function inverse(c:Cube) {
  const r=identity();
  for (let i=0;i<8;i++) { r.cp[c.cp[i]]=i; r.co[c.cp[i]]=(3-c.co[i])%3; }
  for (let i=0;i<12;i++) { r.ep[c.ep[i]]=i; r.eo[c.ep[i]]=c.eo[i]; }
  return r;
}

const moves:Cube[]=[];
const cornerCycles=[[0,1,2,3],[0,3,7,4],[0,4,5,1],[4,7,6,5],[1,5,6,2],[2,6,7,3]];
const edgeCycles=[[0,1,2,3],[0,11,4,8],[1,8,5,9],[4,7,6,5],[2,9,6,10],[3,10,7,11]];

for (let f=0;f<6;f++) {
  const q=identity();
  for (let j=0;j<4;j++) {
    const k=(j+1)%4, c=cornerCycles[f][k], e=edgeCycles[f][k];
    q.cp[c]=cornerCycles[f][j]; q.ep[e]=edgeCycles[f][j];
    if (f%3!==0) q.co[c]=1+((c%2) ^ Number(c>=4) ^ Number(f%3===1));
    if (f%3===2) q.eo[e]=1;
  }
  moves.push(q,compose(q,q),inverse(q));
}

function decode(s:string):Cube|null {
  if (!/^[URFDLB]{54}$/.test(s) || [...faces].some((f,i)=>s[i*9+4]!==f)) return null;
  const c=identity();
  for (const [names,cells,p,o] of [
    [corners,cornerCells,c.cp,c.co],[edges,edgeCells,c.ep,c.eo]
  ] as const) {
    for (let i=0;i<p.length;i++) {
      const word=cells[i].map(j=>s[j]).join('');
      p[i]=-1;
      for (let k=0;k<word.length;k++) {
        const id=names.indexOf(word.slice(k)+word.slice(0,k));
        if (id>=0) { p[i]=id; o[i]=k; break; }
      }
    }
    if (p.includes(-1) || new Set(p).size!==p.length) return null;
  }
  return c;
}

// Rotate positions and sticker colors together around the URF diagonal.
const rename=(s:string)=>[...s].map(f=>'RFULBD'[faces.indexOf(f)]).join('');

function rotate(c:Cube) {
  const r=identity();
  for (const [names,p,o,rp,ro] of [
    [corners,c.cp,c.co,r.cp,r.co],[edges,c.ep,c.eo,r.ep,r.eo]
  ] as const) {
    const ids=names.map(n=>names.findIndex(t=>[...rename(n)].every(f=>t.includes(f))));
    const shifts=names.map((n,i)=>names[ids[i]].indexOf(rename(n)[0]));
    for (let i=0;i<p.length;i++) {
      rp[ids[i]]=ids[p[i]];
      ro[ids[i]]=(o[i]+shifts[i]-shifts[p[i]]+names[i].length)%names[i].length;
    }
  }
  return r;
}

const all=range(18), half=[0,1,2,4,7,9,10,11,13,16];
const face=(m:number)=>Math.floor(m/3);
const allowed=(a:number[])=>range(7).map(last=>a.filter(m=>
  last===6 || (face(m)!==last && face(m)!==last-3)));
const next1=allowed(all), next2=allowed(half);
const undo=(m:number)=>3*face(m)+2-m%3;

function orient(v:number[], base:number) {
  let n=0;
  for (let i=0;i<v.length-1;i++) n=n*base+v[i];
  return n;
}

function unpack(n:number,len:number,base:number) {
  const a=Array(len).fill(0); let sum=0;
  for(let i=len-2;i>=0;i--) {
    a[i]=n%base; sum+=a[i]; n=Math.floor(n/base);
  }
  a[len-1]=(base-sum%base)%base;
  return a;
}

function rank(a:number[]) {
  let n=0;
  for(let i=0;i<a.length;i++) {
    let d=0;
    for(let j=i+1;j<a.length;j++) if(a[j]<a[i]) d++;
    n=n*(a.length-i)+d;
  }
  return n;
}

function permutation(n:number,len:number) {
  const digits=Array(len).fill(0), pool=range(len);
  for(let k=1;k<=len;k++) { digits[len-k]=n%k; n=Math.floor(n/k); }
  return digits.map(d=>pool.splice(d,1)[0]);
}

const masks=[3840,...range(3840).filter(n=>n.toString(2).replace(/0/g,'').length===4)];
const maskId=new Uint16Array(4096);
masks.forEach((v,i)=>maskId[v]=i);

function table(n:number, ops:number[], row:(i:number)=> (m:number)=>number) {
  const t=new Uint16Array(n*18);
  for(let i=0;i<n;i++) {
    const get=row(i);
    for(const m of ops) t[i*18+m]=get(m);
  }
  return t;
}

const twist=table(2187,all,i=>{
  const a=unpack(i,8,3);
  return m=>orient(moves[m].cp.map((p,j)=>(a[p]+moves[m].co[j])%3),3);
});
const flip=table(2048,all,i=>{
  const a=unpack(i,12,2);
  return m=>orient(moves[m].ep.map((p,j)=>a[p]^moves[m].eo[j]),2);
});
const slice=table(495,all,i=>m=>maskId[moves[m].ep.reduce((v,p,j)=>
  v|(((masks[i]>>p)&1)<<j),0)]);

function permTable(len:number,corner:boolean,offset:number) {
  return table(len===4?24:40320,half,i=>{
    const a=permutation(i,len);
    return m=>rank((corner?moves[m].cp:moves[m].ep).slice(offset,offset+len).map(p=>a[p-offset]));
  });
}

const cp=permTable(8,true,0), ep=permTable(8,false,0), sp=permTable(4,false,8);

function distances(a:Uint16Array,b:Uint16Array,ops:number[]) {
  const width=b.length/18, size=a.length/18*width;
  const d=new Uint8Array(size).fill(255), q=new Uint32Array(size);
  let tail=1; d[0]=0;
  for(let h=0;h<tail;h++) {
    const v=q[h], x=Math.floor(v/width)*18, y=(v%width)*18, depth=d[v]+1;
    for(const m of ops) {
      const w=a[x+m]*width+b[y+m];
      if(d[w]===255) { d[w]=depth; q[tail++]=w; }
    }
  }
  return d;
}

const ts=distances(twist,slice,all), fs=distances(flip,slice,all);
const tf=distances(twist,flip,all), cs=distances(cp,sp,half), es=distances(ep,sp,half);

// Cache moves that decrease a tight lower bound. All ten cubes share the cache.
function downhill(a:Uint16Array,b:Uint16Array,d:Uint8Array,ops:number[]) {
  const width=b.length/18, cache=new Int32Array(d.length);
  return (x:number,y:number,left:number)=>{
    const i=x*width+y;
    if(d[i]>left) return 0;
    if(d[i]<left) return 0x3ffff;
    if(cache[i]) return cache[i];
    let mask=0;
    for(const m of ops)
      if(d[a[x*18+m]*width+b[y*18+m]]<left) mask|=1<<m;
    cache[i]=mask;
    return mask;
  };
}

const downTS=downhill(twist,slice,ts,all), downFS=downhill(flip,slice,fs,all);
const downTF=downhill(twist,flip,tf,all);
const downCS=downhill(cp,sp,cs,half), downES=downhill(ep,sp,es,half);
const bits=(rows:number[][])=>rows.map(row=>row.reduce((v,m)=>v|(1<<m),0));
const mask1=bits(next1), mask2=bits(next2);

// Charge skipped moves in their original order to preserve each search budget.
const order=(rows:number[][])=>rows.map(row=>all.map(m=>row.indexOf(m)));
const order1=order(next1), order2=order(next2);

function search(c:Cube,limit:number,budget:number,first:boolean) {
  const path=new Int8Array(40);
  let best:number[]|null=null, bound=limit+1, spent=0;

  function phase2(k:number,left:number,a:number,b:number,s:number,last:number):boolean {
    if(++spent>budget || cs[a*24+s]>left || es[b*24+s]>left) return false;
    if(left===0) return true;

    let mask=mask2[last]&downCS(a,s,left)&downES(b,s,left), used=0;
    while(mask) {
      const m=31-Math.clz32(mask & -mask);
      mask &= mask-1;
      const index=order2[last][m];
      spent+=index-used;
      if(spent>=budget) return false;
      used=index+1;
      path[k]=m;
      if(phase2(k+1,left-1,cp[a*18+m],ep[b*18+m],sp[s*18+m],face(m))) return true;
      if(spent>=budget) return false;
    }
    spent+=next2[last].length-used;
    return false;
  }

  const prefix=[c], previous=new Int8Array(40).fill(-1);

  function finish(k:number,last:number) {
    let i=0;
    while(i<k && previous[i]===path[i]) i++;
    for(;i<k;i++) {
      previous[i]=path[i];
      prefix[i+1]=compose(prefix[i],moves[path[i]]);
    }
    previous[k]=-1;
    const state=prefix[k];
    const a=rank(state.cp), b=rank(state.ep.slice(0,8)), s=rank(state.ep.slice(8));
    for(let d=Math.max(cs[a*24+s],es[b*24+s]);k+d<bound && spent<budget;d++) {
      if(phase2(k,d,a,b,s,last)) {
        bound=k+d; best=Array.from(path.subarray(0,bound));
        if(first) spent=budget;
        break;
      }
    }
  }

  function phase1(k:number,left:number,t:number,f:number,s:number,last:number) {
    spent++;
    if(ts[t*495+s]>left || fs[f*495+s]>left || tf[t*2048+f]>left) return;
    if(left===0) {
      if(k===0 || !half.includes(path[k-1])) finish(k,last);
      return;
    }

    let mask=mask1[last]&downTS(t,s,left)&downFS(f,s,left)&downTF(t,f,left), used=0;
    while(mask) {
      const m=31-Math.clz32(mask & -mask);
      mask &= mask-1;
      const index=order1[last][m];
      spent+=index-used;
      if(spent>=budget) return;
      used=index+1;
      path[k]=m;
      phase1(k+1,left-1,twist[t*18+m],flip[f*18+m],slice[s*18+m],face(m));
      if(spent>=budget) return;
    }
    spent+=next1[last].length-used;
  }

  const t=orient(c.co,3), f=orient(c.eo,2);
  const s=maskId[c.ep.reduce((v,p,j)=>v|((p>=8?1:0)<<j),0)];
  for(let d=Math.max(ts[t*495+s],fs[f*495+s],tf[t*2048+f]);d<bound && spent<budget;d++)
    phase1(0,d,t,f,s,6);
  return best as number[]|null;
}

function solve(c:Cube) {
  let best=search(c,24,1500000,true);
  const views=[c,rotate(c)];
  views.push(rotate(views[1]));

  function attempt(axis:number,inv:boolean,pre:number,budget:number) {
    let state=inv?inverse(views[axis]):views[axis];
    if(pre>=0) state=compose(state,moves[pre]);
    const limit=(best?.length??25)-1-Number(pre>=0);
    let seq=search(state,limit,budget,false);
    if(seq===null) return;
    if(pre>=0) seq.unshift(pre);
    if(inv) seq=seq.reverse().map(undo);
    for(let j=0;j<axis;j++) seq=seq.map(m=>3*'RFULBD'.indexOf(faces[face(m)])+m%3);
    best=seq;
  }

  for(let axis=0;axis<3;axis++)
    for(const inv of [false,true]) attempt(axis,inv,-1,6000000);

  for(const pre of [3,5,6,8,12,14,15,17]) {
    for(let axis=0;axis<3;axis++)
      for(const inv of [false,true]) {
        if(best && best.length<18) break;
        attempt(axis,inv,pre,700000);
      }
  }

  // A left-side turn changes the phase boundary at the far end of the solution.
  if(best && best.length>=18) {
    for(let axis=0;axis<3;axis++) {
      const state=compose(moves[3],views[axis]);
      const seq=search(state,best.length-2,1500000,false);
      if(seq) {
        seq.push(3);
        for(let i=0;i<seq.length;i++)
          for(let j=0;j<axis;j++) seq[i]=3*'RFULBD'.indexOf(faces[face(seq[i])])+seq[i]%3;
        best=seq;
      }
    }
  }
  return best??search(c,30,10000000,true)??[];
}

const input=process.env.MAKEFUN_INPUT_DIR??'/input';
const output=process.env.MAKEFUN_OUTPUT_DIR??'/output';

for(const id of readdirSync(input).sort()) {
  const c=decode(readFileSync(join(input,id,'cube.txt'),'utf8').trim());
  const solution=c?solve(c):[];
  mkdirSync(join(output,id),{recursive:true});
  writeFileSync(
    join(output,id,'solution.txt'),
    solution.map(m=>faces[face(m)]+['','2',"'"][m%3]).join(' ')+'\n'
  );
}
