const form = document.querySelector('#contact-form');
const status = document.querySelector('#contact-status');
form.addEventListener('submit', async event => {
  event.preventDefault();
  const button = form.querySelector('button');
  button.disabled = true;
  status.classList.remove('error');
  status.textContent = 'Sending your inquiry…';
  try {
    const response = await fetch('/inquiries', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(Object.fromEntries(new FormData(form)))});
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Unable to send inquiry.');
    form.reset();
    status.textContent = 'Thank you! Your inquiry has been recorded in this demo.';
  } catch(error) {
    status.classList.add('error'); status.textContent = error.message;
  } finally { button.disabled = false; }
});
const dialog = document.querySelector('#quote-dialog');
document.querySelector('#read-quote').addEventListener('click', () => dialog.showModal());
dialog.querySelector('.close').addEventListener('click', () => dialog.close());
// Keep one FAQ open even in browsers that do not support details[name].
const questions = [...document.querySelectorAll('.accordion details')];
questions.forEach(question => question.addEventListener('toggle', () => {
  if(question.open) questions.forEach(other => {if(other !== question) other.open = false;});
}));
