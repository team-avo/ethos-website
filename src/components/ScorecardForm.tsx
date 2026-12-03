'use client';

import { useEffect } from 'react';

const FORM = 'gform_3';
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EMAIL_ERROR =
  'The email address entered is invalid, please check the formatting (e.g. email@domain.com).';

/**
 * Submits the checklist's form, which Gravity Forms handled on WordPress. The form's
 * markup and the quiz script come with the page; the quiz script fills the hidden
 * fields, skips empty submissions, and shows the results as soon as the element
 * #gform_confirmation_message_3 appears, so we only send the data and add that element.
 */
export function ScorecardForm() {
  useEffect(() => {
    let sending = false;

    async function onSubmit(event: SubmitEvent) {
      const form = event.target as HTMLFormElement;
      if (form.id !== FORM) return;
      event.preventDefault();
      if (sending) return;

      const value = (n: number) => String(new FormData(form).get(`input_${n}`) ?? '').trim();
      if (!showEmailError(form, value(2) !== '' && !EMAIL.test(value(2)))) return;

      sending = true;
      const ok = await fetch('/api/scorecard/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          first_name: value(1),
          email: value(2),
          role: value(3),
          lead_magnet: value(4),
          home_name: value(5),
          score: value(6),
          result: value(7),
          red_flags: value(8),
          website: value(9),
        }),
      })
        .then((res) => res.ok)
        .catch(() => false);

      // The results appear either way; only the message differs.
      const message = document.createElement('div');
      message.id = 'gform_confirmation_message_3';
      message.className = 'gform_confirmation_message_3 gform_confirmation_message';
      message.textContent = ok
        ? 'Thank you. Your results are below.'
        : "Your results are below, but we couldn't send your details. Please call us instead at (323) 942-9996.";
      const wrapper = document.createElement('div');
      wrapper.id = 'gform_confirmation_wrapper_3';
      wrapper.className =
        'gform_confirmation_wrapper gform-theme gform-theme--foundation gform-theme--framework gform-theme--orbital';
      wrapper.append(message);
      document.getElementById('gform_wrapper_3')?.replaceWith(wrapper);
    }

    document.addEventListener('submit', onSubmit);
    return () => document.removeEventListener('submit', onSubmit);
  }, []);

  return null;
}

/** Shows or clears the email error. Returns whether the form may be sent. */
function showEmailError(form: HTMLFormElement, invalid: boolean) {
  const field = form.querySelector('#field_3_2');
  field?.classList.toggle('gfield_error', invalid);
  field?.querySelector('.gfield_validation_message')?.remove();
  if (invalid) {
    const error = document.createElement('div');
    error.className = 'gfield_description validation_message gfield_validation_message';
    error.setAttribute('role', 'alert');
    error.textContent = EMAIL_ERROR;
    field?.append(error);
    form.querySelector<HTMLInputElement>('#input_3_2')?.focus();
  }
  return !invalid;
}
