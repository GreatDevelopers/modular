import type { Operation, OperationInfo, Value } from './core/contract.js';

const form = document.querySelector<HTMLFormElement>('#calculator');
const select = document.querySelector<HTMLSelectElement>('#operation');
const fields = document.querySelector<HTMLElement>('#arguments');
const help = document.querySelector<HTMLElement>('#operation-help');
const output = document.querySelector<HTMLOutputElement>('#result');
const update = document.querySelector<HTMLButtonElement>('#update');

if (!form || !select || !fields || !help || !output || !update) {
  throw new Error('Calculator form is incomplete.');
}

const apiMode = new URLSearchParams(location.search).get('mode') === 'api';
const mode = document.querySelector<HTMLElement>('#mode');
if (mode) mode.textContent = apiMode ? 'API mode' : 'Local mode';

async function initialize(
  form: HTMLFormElement, select: HTMLSelectElement, fields: HTMLElement,
  help: HTMLElement, output: HTMLOutputElement,
): Promise<void> {
  // API mode never downloads the browser's operation modules.
  const local = apiMode ? undefined : {
    catalog: (await import('./core/catalog.generated.js')).operations,
    evaluate: (await import('./core/evaluate.js')).evaluate,
  };
  let catalog: readonly OperationInfo[];
  if (local) {
    catalog = local.catalog;
  } else {
    const response = await fetch('/operations');
    if (!response.ok) throw new Error('Could not load the operation list.');
    catalog = await response.json() as OperationInfo[];
  }

  if (catalog.length === 0) throw new Error('No operations are available.');
  for (const operation of catalog) select.add(new Option(operation.label, operation.id));

  function renderInputs() {
    const operation = catalog.find(({ id }) => id === select.value);
    if (!operation) return;
    fields.replaceChildren();
    help.textContent = operation.description + ' Example: ' +
      operation.example.map((value) => JSON.stringify(value)).join(', ');
    for (const input of operation.inputs) {
      const label = document.createElement('label');
      label.textContent = input.name;
      const field = document.createElement('input');
      field.required = true;
      field.type = input.kind === 'number' ? 'number' : 'text';
      if (input.kind === 'number') field.step = 'any';
      else field.placeholder = '[1, 2]';
      label.append(field);
      fields.append(label);
    }
    output.textContent = '';
  }

  select.addEventListener('change', renderInputs);
  renderInputs();
  form.hidden = false;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (select.disabled) return;
    const operation = catalog.find(({ id }) => id === select.value);
    if (!operation) return;
    select.disabled = true;
    try {
      const args = Array.from(fields.querySelectorAll('input'), (field) => {
        if (field.type === 'number') return field.valueAsNumber;
        try {
          return JSON.parse(field.value) as unknown;
        } catch {
          throw new Error('Enter vectors as JSON arrays, for example [1, 2].');
        }
      });
      let outcome: { error: string } | { result: Value };
      if (local) {
        outcome = local.evaluate(operation as Operation, args);
      } else {
        const response = await fetch('/calculate', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ op: operation.id, args }),
        });
        outcome = await response.json() as typeof outcome;
      }
      output.textContent = 'error' in outcome
        ? outcome.error + ' ' + help.textContent
        : 'Result: ' + JSON.stringify(outcome.result);
    } catch (error) {
      output.textContent = (error instanceof Error ? error.message : 'Calculation failed.') +
        ' ' + help.textContent;
    } finally {
      select.disabled = false;
    }
  });
}

initialize(form, select, fields, help, output).catch(() => {
  output.textContent = apiMode
    ? 'Could not load operations. Check the API connection and reload.'
    : 'Could not load the calculator.';
});

if ('serviceWorker' in navigator) {
  const updateButton = update;
  const workers = navigator.serviceWorker;
  const hadController = Boolean(workers.controller);
  workers.addEventListener('controllerchange', () => {
    if (hadController) location.reload();
  });
  workers.register('/sw.js', { type: 'module' }).then((registration) => {
    function showUpdate() {
      updateButton.hidden = false;
      updateButton.onclick = () => registration.waiting?.postMessage('activate-update');
    }

    if (registration.waiting) showUpdate();
    registration.addEventListener('updatefound', () => {
      const worker = registration.installing;
      worker?.addEventListener('statechange', () => {
        if (worker.state === 'installed' && workers.controller) showUpdate();
      });
    });

    function checkForUpdates() {
      if (navigator.onLine) void registration.update().catch(() => {});
    }

    window.addEventListener('online', checkForUpdates);
    window.addEventListener('focus', checkForUpdates);
    window.setInterval(checkForUpdates, 60_000);
  }).catch((error: unknown) => console.warn('Offline support could not be enabled.', error));
}
