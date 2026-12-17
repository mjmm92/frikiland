"use strict";
(function(root){
  const mean=a=>a.reduce((s,n)=>s+n,0)/(a.length||1);
  function shuffle(a,rng=Math.random){const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;}
  function capacities(n,size=2,count=0){
    if(n<2)return [];
    const needed=Math.ceil(n/Math.max(2,size));
    const k=count?Math.max(1,Math.min(n,Math.trunc(count))):needed;
    return Array.from({length:k},(_,i)=>Math.floor(n/k)+(i<n%k?1:0));
  }
  const split=(a,s)=>{let i=0;return s.map(n=>a.slice(i,i+=n));};
  const signature=groups=>groups.map(g=>g.map(p=>String(p.id)).sort().join(",")).sort().join("|");
  const known=p=>Number.isInteger(p.age)&&p.age>=0&&p.age<=120;
  function parameters(people){const ages=people.filter(known).map(p=>p.age),center=mean(ages);return {center,rate:ages.length/people.length,scale:Math.max(5,Math.sqrt(mean(ages.map(a=>(a-center)**2))))};}
  function quality(groups,stats){
    return groups.reduce((s,g)=>{const a=g.filter(known);const v=a.reduce((q,p)=>q+(p.age-stats.center)/stats.scale,0)/g.length;return s+v*v*g.length+.12*g.length*(a.length/g.length-stats.rate)**2;},0);
  }
  function partition(people,s,{mode="balance",previous="",rng=Math.random}={}){
    if(!s.length)return [];
    if(mode==="random"||people.filter(known).length<2){
      let teams=split(shuffle(people,rng),s);
      for(let j=0;j<20&&signature(teams)===previous;j++)teams=split(shuffle(people,rng),s);
      return teams;
    }
    const stats=parameters(people),a=shuffle(people,rng);
    let best=null,alt=null,bestQ=Infinity,altQ=Infinity;
    function consider(g){const q=quality(g,stats);if(q<bestQ-1e-10){bestQ=q;best=g.map(x=>[...x]);}if(q<altQ-1e-10&&signature(g)!==previous){altQ=q;alt=g.map(x=>[...x]);}}
    if(a.length<=10){
      const bins=s.map(()=>[]);
      function visit(i){
        if(i===a.length){consider(bins);return;}
        const same=new Set();
        for(let j=0;j<bins.length;j++){
          if(bins[j].length===s[j]||(!bins[j].length&&same.has(s[j])))continue;
          if(!bins[j].length)same.add(s[j]);
          bins[j].push(a[i]);visit(i+1);bins[j].pop();
        }
      }
      visit(0);
    }else{
      const rounds=a.length>60?55:96;
      for(let t=0;t<rounds;t++){
        const g=split(shuffle(a,rng),s);let q=quality(g,stats);
        for(let j=0;j<Math.min(240,a.length*5);j++){
          const x=Math.floor(rng()*g.length),y=Math.floor(rng()*g.length);if(x===y)continue;
          const i=Math.floor(rng()*g[x].length),k=Math.floor(rng()*g[y].length);
          [g[x][i],g[y][k]]=[g[y][k],g[x][i]];
          const z=quality(g,stats);
          if(z>q+1e-10)[g[x][i],g[y][k]]=[g[y][k],g[x][i]];else q=z;
        }
        consider(g);
      }
    }
    // A reroll never trades a meaningful loss of balance for novelty.
    const chosen=alt&&altQ<=bestQ+.07?alt:best;
    return shuffle(chosen,rng).map(g=>shuffle(g,rng));
  }
  const api={capacities,partition,signature,quality,parameters};
  if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.Reparto=api;
})(typeof globalThis==="undefined"?this:globalThis);
