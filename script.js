/* Feed Me Chutney shared site script */
function fb(img){
  if(img.dataset.next){img.src=img.dataset.next;img.dataset.next='';return;}
  const d=document.createElement('div');d.className='ph';d.setAttribute('role','img');
  d.setAttribute('aria-label',img.alt||'Feed Me Chutney image');d.textContent=img.dataset.emoji||'🫙';img.replaceWith(d);
}
document.querySelectorAll('img[data-local]').forEach(i=>{if(i.dataset.useLocal==='true')i.src=i.dataset.local;});
document.querySelectorAll('img[onerror="fb(this)"]').forEach(i=>{if(i.complete&&!i.naturalWidth)fb(i);});
const toggle=document.querySelector('.toggle'),menu=document.querySelector('.links');
if(toggle&&menu){
  toggle.addEventListener('click',()=>{menu.classList.toggle('open');toggle.setAttribute('aria-expanded',String(menu.classList.contains('open')));});
  menu.addEventListener('click',e=>{if(e.target.closest('a')){menu.classList.remove('open');toggle.setAttribute('aria-expanded','false');}});
}
document.querySelectorAll('[data-page]').forEach(a=>{if(a.dataset.page===document.body.dataset.page)a.classList.add('active');});

const quantities=[...document.querySelectorAll('[data-qty]')];
function updateCart(){
  let subtotal=0;const lines=document.querySelector('#cart-lines');
  if(lines)lines.replaceChildren();
  const summary=[];
  quantities.forEach(input=>{
    const quantity=Math.max(0,Math.min(99,parseInt(input.value,10)||0));
    input.value=quantity;
    const price=Number(input.dataset.price)||0;
    const name=input.dataset.name||'Chutney';
    const lineTotal=quantity*price;subtotal+=lineTotal;
    if(quantity){
      summary.push(`${name} × ${quantity} — $${lineTotal.toFixed(2)}`);
      if(lines){
        const row=document.createElement('div');row.className='cartrow';
        const label=document.createElement('span');label.textContent=`${name} × ${quantity}`;
        const amount=document.createElement('b');amount.textContent='$'+lineTotal.toFixed(2);
        row.append(label,amount);lines.appendChild(row);
      }
    }
  });
  const subtotalEl=document.querySelector('#subtotal'),bar=document.querySelector('#shipbar'),msg=document.querySelector('#shipmsg'),orderSummary=document.querySelector('#ordersummary');
  if(subtotalEl)subtotalEl.textContent='$'+subtotal.toFixed(2);
  if(bar)bar.style.width=Math.min(100,subtotal/69*100)+'%';
  if(msg)msg.textContent=subtotal>=69?'Free shipping threshold reached; final shipping confirmed by email.':'Add $'+(69-subtotal).toFixed(2)+' more for qualifying free shipping.';
  if(orderSummary)orderSummary.value=summary.length?summary.join('\n')+'\nSubtotal: $'+subtotal.toFixed(2):'';
}
quantities.forEach(input=>input.addEventListener('input',updateCart));
updateCart();

document.querySelectorAll('[data-filter]').forEach(button=>button.addEventListener('click',()=>{
  document.querySelectorAll('[data-filter]').forEach(b=>b.classList.toggle('active',b===button));
  document.querySelectorAll('[data-category]').forEach(card=>card.hidden=!(button.dataset.filter==='all'||card.dataset.category===button.dataset.filter));
}));

/* Build the order email directly so quantity and subtotal are reliably included
   in the message body (mailto text/plain hidden fields vary by email client). */
document.querySelectorAll('form[action^="mailto:"]').forEach(form=>{
  form.addEventListener('submit',event=>{
    const orderSummary=form.querySelector('#ordersummary');
    if(!orderSummary)return; // Other mailto forms keep their normal behavior.
    event.preventDefault();
    updateCart();
    if(!orderSummary.value.trim()){
      alert('Please select at least one product before sending your order request.');
      return;
    }
    const fields=new FormData(form);
    const get=name=>String(fields.get(name)||'').trim();
    const body=[
      'Hello Feed Me Chutney!',
      '',
      'I would like to place the following order:',
      '',
      orderSummary.value,
      '',
      'Customer information:',
      'Name: '+get('Name'),
      'Email: '+get('Email'),
      'Phone: '+get('Phone'),
      'Notes: '+get('Notes'),
      '',
      'Please confirm availability, shipping, and payment. Thank you!'
    ].join('\n');
    const subject='Feed Me Chutney Order Request';
    const recipient=(form.getAttribute('action').split(':')[1]||'feedmechutney@gmail.com').trim();
    window.location.href='mailto:'+recipient+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
  });
});
