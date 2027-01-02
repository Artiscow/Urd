/**
 * Core block: form, sent through the visitor's email client (mailto) or to an optional endpoint, with a honeypot against bots.
 * Visitor input is never HTML.
 * Notes: docs/engine-notes/blocks/form.md (Urd repository).
 */
import { isSpam, validate, buildMailto, buildPayload, sendsBy, isRequired } from '../form-model.js';
import { endpointRequest } from '../endpoint.js';
import { valueOf, carryTyped, emptyTyped } from '../typed.js';
// t() for visitor texts (the site language), ta() for the editor chrome and the seed defaults (the admin language); never called at module level.
import { t, ta, adminLocaleReady } from '../i18n.js';

const el2 = (tag, className, textContent) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (textContent != null) node.textContent = textContent;
  return node;
};

/* ---------- Form rendering ---------- */

function fieldControl(field) {
  // A visitor's dropdown is a native select in the site's look (ADR-0009 covers editing UI); its empty placeholder makes the required check possible.
  if (field.type === 'select') {
    const control = el2('select', 'urd-form-input urd-form-select');
    const placeholder = el2('option', null, t('form.choose'));
    placeholder.value = '';
    control.appendChild(placeholder);
    for (const option of field.options ?? []) {
      const node = el2('option', null, option);
      node.value = option;
      control.appendChild(node);
    }
    control.name = field.id;
    control.dataset.fieldId = field.id;
    return control;
  }
  const control = field.type === 'textarea'
    ? el2('textarea', 'urd-form-input')
    : el2('input', 'urd-form-input');
  if (field.type !== 'textarea') {
    control.type = field.type === 'email' ? 'email'
      : field.type === 'tel' ? 'tel'
        : field.type === 'date' ? 'date'
          : field.type === 'checkbox' ? 'checkbox' : 'text';
  }
  if (field.type === 'textarea') control.rows = 4;
  control.name = field.id;
  control.id = `${field.id}-in`;
  if (field.required && field.type !== 'checkbox') control.required = true;
  control.dataset.fieldId = field.id;
  return control;
}

/** A field's name with its star, the name in a box of its own, which the editor writes in. */
function fieldName(tag, field) {
  const node = el2(tag, 'urd-form-label');
  node.append(el2('span', null, field.label), isRequired(field) ? ' *' : '');
  return node;
}

/** One form row for the field: structure and control vary with the type. */
function fieldRow(field, controls) {
  // Radio group: fieldset/legend instead of a wrapping label, one radio per option sharing a name.
  // Harvesting reads the group's :checked.
  if (field.type === 'radio') {
    const row = el2('fieldset', 'urd-form-row urd-form-fieldset');
    row.appendChild(fieldName('legend', field));
    for (const option of field.options ?? []) {
      const optLabel = el2('label', 'urd-form-check');
      const radio = el2('input');
      radio.type = 'radio';
      radio.name = field.id;
      radio.value = option;
      optLabel.append(radio, el2('span', null, option));
      row.appendChild(optLabel);
    }
    controls[field.id] = row;
    return row;
  }
  // Checkbox: the box comes BEFORE the label, as the convention is.
  if (field.type === 'checkbox') {
    const row = el2('label', 'urd-form-row urd-form-checkrow');
    const inner = el2('span', 'urd-form-check');
    const control = fieldControl(field);
    controls[field.id] = control;
    inner.append(control, fieldName('span', field));
    row.appendChild(inner);
    return row;
  }
  const row = el2('label', 'urd-form-row');
  const control = fieldControl(field);
  controls[field.id] = control;
  row.append(fieldName('span', field), control);
  return row;
}

function renderForm(host, props, ctx, key) {
  const fields = props.fields ?? [];
  const form = el2('form', 'urd-form-form');
  form.noValidate = true;

  const controls = {};
  for (const [index, field] of fields.entries()) {
    const row = fieldRow(field, controls);
    const error = el2('span', 'urd-form-error');
    error.dataset.for = field.id;
    row.appendChild(error);
    if (ctx.preview) row.dataset.entry = field.id ?? String(index);
    form.appendChild(row);
  }

  // Honeypot: hidden from humans, filled in by bots. Never visible, never tabbable.
  const honeypot = el2('input', 'urd-form-hp');
  honeypot.type = 'text';
  honeypot.name = 'website';
  honeypot.tabIndex = -1;
  honeypot.autocomplete = 'off';
  honeypot.setAttribute('aria-hidden', 'true');
  form.appendChild(honeypot);

  const submit = el2('button', 'urd-form-submit', props.submitLabel || t('form.send'));
  submit.type = 'submit';
  form.appendChild(submit);

  const status = el2('p', 'urd-form-status');
  form.appendChild(status);
  /** Draws how the sending goes: the button held while it is under way, and the words when it is over. */
  const tell = carryTyped(key, form, controls, ({ busy = false, kind = '', text = '' }) => {
    submit.disabled = busy;
    status.className = `urd-form-status${kind ? ` ${kind}` : ''}`;
    status.textContent = text;
  });
  const by = sendsBy(props);
  // A form that reaches nobody says so in the editor before anyone presses the button.
  if (ctx.preview && !by) {
    tell({ kind: 'error' });
    adminLocaleReady.then(() => tell({ kind: 'error', text: ta('form.previewCannotSend') }));
  }

  const showErrors = (errors) => {
    for (const field of fields) {
      const cell = form.querySelector(`.urd-form-error[data-for="${CSS.escape(field.id)}"]`);
      if (cell) cell.textContent = errors[field.id] ?? '';
    }
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (ctx.preview && !by) return;
    tell({});
    const values = Object.fromEntries(fields.map((field) => [field.id, valueOf(controls[field.id])]));

    // Spam: act as if it went through, but send nothing (do not tip off the bot).
    if (isSpam(honeypot.value)) {
      tell({ kind: 'ok', text: props.successText || t('form.thanks') });
      return;
    }

    const result = validate(fields, values, {
      required: t('form.required'),
      email: t('form.invalidEmail'),
      choice: t('form.invalidChoice'),
      date: t('form.invalidDate'),
    });
    showErrors(result.errors);
    if (!result.ok) return;

    if (ctx.preview) {
      const text = by === 'mailto' && props.mode === 'endpoint' ? ta('form.previewOkEmail', { recipient: props.recipient }) : ta('form.previewOk');
      tell({ kind: 'ok', text });
      return;
    }

    // Endpoint mode shows the owner's receipt text or that the message was sent; mailto mode says the visitor sends the opened draft.
    const done = (text) => {
      emptyTyped(key, form);
      tell({ kind: 'ok', text });
    };

    if (by === 'endpoint') {
      tell({ busy: true });
      try {
        // The page's address under `page`, with `side` beside it for endpoints written against the earlier key (SCHEMA.md).
        const payload = buildPayload(fields, values, { page: location.pathname, side: location.pathname });
        const res = await fetch(props.endpoint, endpointRequest(props.endpoint, payload));
        if (!res.ok) throw new Error(String(res.status));
        done(props.successText || t('form.thanks'));
      } catch {
        tell({ kind: 'error', text: t('form.sendFailed') });
      }
    } else {
      const url = buildMailto(props.recipient, props.subject || t('form.subjectDefault'), fields, values, { yes: t('form.yes') });
      if (!url) {
        tell({ kind: 'error', text: t('form.noRecipient') });
        return;
      }
      window.location.href = url;
      done(t('form.mailtoOpened'));
    }
  });

  host.appendChild(form);
  // The names and the button's words are written on the page, one left empty getting the words its settings give it.
  const names = [...form.querySelectorAll('.urd-form-label > span')];
  const read = () => fields.map((field, i) => ({ ...field, label: names[i].textContent ?? '' }));
  ctx.write?.(host.parentElement, ctx, [
    ...names.map((node) => ({ node, key: 'fields', empty: () => ta('form.fieldFallback'), read })),
    { node: submit, key: 'submitLabel', empty: () => ta('form.sendDefault') },
  ]);
}

/* ---------- The block ---------- */

function renderFormBlock(el, props, ctx) {
  const host = el2('div', 'urd-form');
  el.appendChild(host);
  // The editor draws the form empty each time; only a visitor's words are carried.
  renderForm(host, props, ctx, ctx.preview ? undefined : el.dataset.blockId);

  if (ctx.preview) {
    // The block's help (ADR-0008): the send modes and the field conventions need explaining.
    Promise.all([import('../hint.js'), adminLocaleReady]).then(([{ attachHint }]) => {
      if (!el.isConnected) return;
      attachHint(el, {
        title: ta('hintForm.title'),
        lines: [ta('hintForm.l1'), ta('hintForm.l2'), ta('hintForm.l3'), ta('hintForm.l4'), ta('hintForm.l5')],
      });
    });
  }
}

/**
 * The seed rule (ADR-0012): the field labels are written into props at insertion time, translated ONCE with the admin language.
 */
export const defaultFormFields = () => [
  { id: 'name', label: ta('form.fieldName'), type: 'text', required: true },
  { id: 'email', label: ta('form.fieldEmail'), type: 'email', required: true },
  { id: 'message', label: ta('form.fieldMessage'), type: 'textarea', required: true },
];

export const formBlock = {
  version: 1,
  // Natural height in the mobile row grid; on the desktop the push pass owns the box.
  autoGrow: true,
  label: 'Form',
  labelKey: 'blocks.form',
  defaults: () => ({
    recipient: '', subject: '', mode: 'mailto', endpoint: '',
    submitLabel: ta('form.sendDefault'), successText: ta('form.thanksDefault'), fields: defaultFormFields(),
  }),
  migrations: {},
  render: renderFormBlock,
};
