// The device hint sets a starting budget. Frame pacing governs later reductions.
export const levels = {
  low:    {pixels:360000, dpr:1.25, shadow:768, idleMs:80},
  medium: {pixels:980000, dpr:1.7, shadow:1536, idleMs:50},
  high:   {pixels:1900000,dpr:2, shadow:2048, idleMs:38}
};
export function initialLevel(choice, compact, cores, memory) {
  if (Object.hasOwn(levels,choice)) return choice;
  if ((memory && memory<=2) || (cores && cores<=2)) return 'low';
  return compact || (cores && cores<=4) ? 'medium' : 'high';
}
export function sizeFor(width,ratio,level,scale=1,compact=false) {
  const q=levels[level];
  const pixels=Math.min(q.pixels, compact ? 780000 : Infinity);
  const w=Math.max(1,Math.floor(Math.sqrt(scale)*Math.min(width*Math.min(ratio,q.dpr), Math.sqrt(pixels*1.55))));
  return [w,Math.max(1,Math.round(w/1.55))];
}
export const contextOptions = {
  alpha:true, antialias:true, powerPreference:'default', failIfMajorPerformanceCaveat:true
};

// Ignore visibility changes, long task outliers, and intentional idle throttling.
export function governor() {
  let elapsed=0, frames=0, bad=0, good=0;
  return (dt,busy,scale) => {
    if (!dt || dt>500) return scale;
    if (!busy && dt<105) return scale;
    elapsed+=dt;
    if (++frames<20) return scale;
    const mean=elapsed/frames;
    elapsed=frames=0;
    bad=mean>45 ? bad+1 : 0;
    good=mean<21 ? good+1 : 0;
    if (bad>=2) {
      bad=0;
      if (scale<=.46) return mean>110 ? 0 : scale;
      return Math.max(.46,scale*.65);
    }
    if (good>=4) {good=0;return Math.min(1,scale+.1);}
    return scale;
  };
}
