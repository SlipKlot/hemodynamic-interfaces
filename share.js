import qrcode from './vendor/qrcode-generator.js';

const copy = {
  en: {
    title:'Share this moment',
    scan:'Scan to open this moment',
    url:'Link to this moment',
    open:'Open link',
    copy:'Copy link',
    done:'Link copied.',
    select:'Link selected. Use your device’s copy command.',
    noQR:'This link is too long for a QR code. You can copy it below.',
    close:'Close',
  },
  ru: {
    title:'Поделиться моментом',
    scan:'Сканируйте, чтобы открыть этот момент',
    url:'Ссылка на этот момент',
    open:'Открыть ссылку',
    copy:'Скопировать ссылку',
    done:'Ссылка скопирована.',
    select:'Ссылка выделена. Используйте команду копирования на вашем устройстве.',
    noQR:'Ссылка слишком длинная для QR-кода. Её можно скопировать ниже.',
    close:'Закрыть',
  },
};

function configureStyles() {
  if(document.getElementById('share-styles')) return;
  const style=document.createElement('style');
  style.id='share-styles';
  style.textContent=`
    .share-dialog {width:min(26rem,calc(100% - 2rem));max-height:calc(100dvh - 2rem);overflow:auto;padding:1.25rem;margin:auto;background:#10212b;color:#f3f0e9;border:1px solid #526671;border-radius:12px}
    .share-dialog::backdrop {background:rgb(0 7 12 / .76)}
    .share-dialog h2 {font:1.65rem/1.15 Georgia,serif;margin:0 0 .8rem}
    .share-dialog img {display:block;margin:1rem auto;width:min(100%,17rem);height:auto;image-rendering:pixelated}
    .share-dialog label {display:block;color:#c5d6db;font-size:.94rem}
    .share-dialog input {display:block;width:100%;box-sizing:border-box;margin:.3rem 0 .75rem;padding:.6rem;border:1px solid #657983;border-radius:5px;background:#081920;color:#fff;font:inherit}
    .share-dialog .share-actions {display:flex;gap:.5rem;flex-wrap:wrap;align-items:center}
    .share-dialog button,.share-dialog a {font:inherit;padding:.5rem .65rem;border:1px solid #5c717b;border-radius:5px;color:#f3f0e9;background:transparent}
    .share-dialog .share-copy {background:#a9dfcf;color:#102825}
    .share-dialog .share-status:not(:empty),.share-dialog .share-error {margin:.7rem 0}
    .share-dialog :focus-visible {outline:3px solid #ffd086;outline-offset:2px}
  `;
  document.head.append(style);
}

function element(tag,text) {
  const node=document.createElement(tag);
  if(text) node.textContent=text;
  return node;
}

export function showShare(url,lang='ru') {
  const href=new URL(url,document.baseURI).href;
  if(!/^https?:\/\//i.test(href)) throw new TypeError('Expected an HTTP or HTTPS link');
  const language=lang==='en'?'en':'ru';
  const words=copy[language];
  configureStyles();
  const previous=document.getElementById('share-moment-dialog');
  if(previous) {
    previous.close();
    previous.remove();
  }

  const dialog=element('dialog');
  dialog.id='share-moment-dialog';
  dialog.className='share-dialog';
  dialog.lang=language;
  dialog.setAttribute('aria-labelledby','share-moment-title');
  const heading=element('h2',words.title);
  heading.id='share-moment-title';
  dialog.append(heading);

  try {
    // URL.href serialises non-ASCII characters before byte-mode encoding.
    const qr=qrcode(0,'M');
    qr.addData(href,'Byte');
    qr.make();
    const image=element('img');
    image.alt=words.scan;
    image.src=qr.createDataURL(6,24); // Four quiet-zone modules on all sides.
    dialog.append(image);
  } catch {
    const message=element('p',words.noQR);
    message.className='share-error';
    dialog.append(message);
  }

  const label=element('label',words.url);
  const input=element('input');
  input.readOnly=true;
  input.type='url';
  input.dir='ltr';
  input.value=href;
  label.append(input);
  const actions=element('div');
  actions.className='share-actions';
  const copyButton=element('button',words.copy);
  copyButton.type='button';
  copyButton.className='share-copy';
  const link=element('a',words.open);
  link.href=href;
  const close=element('button',words.close);
  close.type='button';
  const feedback=element('p');
  feedback.className='share-status';
  feedback.setAttribute('role','status');
  copyButton.onclick=async () => {
    try {
      await navigator.clipboard.writeText(href);
      feedback.textContent=words.done;
    } catch {
      input.focus();
      input.select();
      let copied=false;
      try { copied=document.execCommand('copy'); } catch {}
      feedback.textContent=copied?words.done:words.select;
    }
  };
  close.onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>dialog.remove(),{once:true});
  actions.append(copyButton,link,close);
  dialog.append(label,actions,feedback);
  document.body.append(dialog);
  dialog.showModal();
  copyButton.focus();
  return dialog;
}
