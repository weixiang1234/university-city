const log = document.querySelector('pre');
const status = document.querySelector('[role=status]');
const routes = ['index.html', ...['engineering','innovation','industry','memories','milestones','projects','campus']
  .map(key=>'district.html?district='+key)];
let count = 0, failures = 0, readers = 0;
for (const route of routes) {
  const frame = document.createElement('iframe');
  frame.height = 844;
  frame.width = 320;
  frame.src = '../'+route;
  const ready = new Promise(resolve => {frame.onload = resolve;});
  document.body.append(frame);
  await ready;
  const doc = frame.contentDocument;
  const toggle = doc.getElementById('star-toggle');
  if (toggle?.getAttribute('aria-pressed') === 'false') toggle.click();
  await doc.fonts.ready;
  for (const width of [320,360,390,768,920,1024,1366]) {
    frame.width = width;
    const root = doc.documentElement;
    // Reading the frame's box flushes the outer document's layout first.
    frame.getBoundingClientRect();
    const issues = [];
    if (root.scrollWidth > root.clientWidth+1) {
      const overflow = [...doc.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>root.clientWidth+1);
      issues.push('overflow '+(root.scrollWidth-root.clientWidth)+' px at '+overflow.slice(0,5).map(e=>e.className.baseVal||e.className||e.tagName).join(', '));
    }
    const buttons = [...doc.querySelectorAll('.atlas-pins > *')].map(e=>e.getBoundingClientRect());
    for (const [i,a] of buttons.entries()) {
      if (a.left<0 || a.right>root.clientWidth) issues.push('clipped pin '+(i+1));
      for (const [j,b] of buttons.entries()) if (i<j && a.left<b.right && b.left<a.right && a.top<b.bottom && b.top<a.bottom)
        issues.push('overlap '+[i+1,j+1].join('/'));
    }
    const card = doc.querySelector('.story-card:has(.story-photo) .open-story-card');
    if (card) {
      card.click();
      const story = doc.querySelector('.story-dialog');
      const viewer = doc.querySelector('.photo-viewer');
      function checkDialog(dialog, label) {
        if (!dialog.open || dialog.scrollWidth > dialog.clientWidth+1) issues.push(label+' overflow');
        const rect = dialog.getBoundingClientRect();
        if (rect.left < 0 || rect.right > width+1) issues.push(label+' clipped');
        for (const button of dialog.querySelectorAll('button')) {
          if (button.getClientRects().length && button.getBoundingClientRect().height < 43.5) {
            issues.push(label+' short control '+button.textContent);
          }
        }
      }
      checkDialog(story,'story');
      story.querySelector('.story-photo').click();
      const img = viewer.querySelector('img');
      await img.decode();
      checkDialog(viewer,'gallery');
      const closed = el => new Promise(resolve => {
        el.addEventListener('close',resolve,{once:true});
        el.close();
      });
      await closed(viewer);
      await closed(story);
      readers++;
    }
    if (issues.length) {
      failures++;
      log.textContent += 'FAIL '+route+' '+width+' · '+issues.join(' · ')+'\n';
    }
    count++;
  }
  frame.remove();
  log.textContent += route+' checked\n';
}
status.textContent = (count-failures)+' / '+count+' passed · '+readers+' story and gallery pairs';
document.title = (failures ? 'FAIL' : 'PASS')+' · Atlas layout';
