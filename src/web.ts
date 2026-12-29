import { add, subtract } from './core.js';

const form = document.querySelector<HTMLFormElement>('#calculator');
const first = document.querySelector<HTMLInputElement>('#first');
const second = document.querySelector<HTMLInputElement>('#second');
const output = document.querySelector<HTMLOutputElement>('#result');

if (!form || !first || !second || !output) {
  throw new Error('Calculator form is incomplete.');
}

form.addEventListener('submit', (event) => {
  // Prevent navigation: the shared core runs in the browser.
  event.preventDefault();

  const a = first.valueAsNumber;
  const b = second.valueAsNumber;
  if (!Number.isFinite(a) || !Number.isFinite(b)) {
    output.textContent = 'Enter two finite numbers.';
    return;
  }

  const operation = event.submitter instanceof HTMLButtonElement ? event.submitter.value : 'add';
  const result = operation === 'subtract' ? subtract(a, b) : add(a, b);
  output.textContent = Number.isFinite(result)
    ? 'Result: ' + result
    : 'Result is outside the finite number range.';
});

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js').catch((error: unknown) => {
    console.warn('Offline support could not be enabled.', error);
  });
}
