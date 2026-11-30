const bidForm = document.querySelector('.zdw-bid-registration form');

if (bidForm) {
  const team = bidForm.querySelector('[data-team-members]');
  const add = team ? team.querySelector('[data-add-member]') : null;
  const template = bidForm.querySelector('template');
  let next = team ? team.querySelectorAll('[data-member]').length : 0;

  const updateRemoveButtons = () => {
    if (!team) return;
    const rows = team.querySelectorAll('[data-member]');
    rows.forEach((row) => {
      const btn = row.querySelector('[data-remove-member]');
      if (btn) {
        btn.hidden = rows.length <= 1;
      }
    });
  };

  const addMemberRow = (focusNew = false) => {
    if (!team || !add || !template) return;
    const row = template.content.cloneNode(true);
    row.querySelectorAll('input').forEach((input) => {
      input.name = input.name.replace('INDEX', String(next));
    });
    next += 1;
    add.before(row);
    updateRemoveButtons();
    if (focusNew) {
      const inserted = add.previousElementSibling;
      const firstInput = inserted ? inserted.querySelector('input') : null;
      if (firstInput) firstInput.focus();
    }
  };

  const refresh = () => {
    bidForm.querySelectorAll('[data-condition]').forEach((group) => {
      const trigger = bidForm.elements.namedItem(group.dataset.condition);
      const visible = Boolean(trigger && trigger.value === group.dataset.value);
      group.hidden = !visible;
      if (visible && group === team && group.querySelectorAll('[data-member]').length === 0) {
        addMemberRow(false);
      }
      group.querySelectorAll('input, textarea, select, button').forEach((input) => {
        input.disabled = !visible;
      });
    });
    updateRemoveButtons();
  };

  bidForm.addEventListener('change', refresh);
  refresh();

  if (add && team) {
    add.addEventListener('click', () => addMemberRow(true));

    team.addEventListener('click', (event) => {
      if (!event.target.matches('[data-remove-member]')) return;
      if (team.querySelectorAll('[data-member]').length <= 1) return;
      event.target.closest('[data-member]').remove();
      updateRemoveButtons();
      add.focus();
    });
  }

  // Client-side PDF type and size validation before submit
  const portfolioInput = bidForm.querySelector('input[type="file"][name="portfolio"]');
  const portfolioError = bidForm.querySelector('[data-portfolio-error]');

  const validatePortfolio = () => {
    if (!portfolioInput) return true;
    const file = portfolioInput.files && portfolioInput.files[0];
    let message = '';

    if (file) {
      const maxBytes = Number(portfolioInput.dataset.maxBytes || 10 * 1024 * 1024);
      const lowerName = (file.name || '').toLowerCase();
      const isPdf = file.type === 'application/pdf' || lowerName.endsWith('.pdf');
      if (!isPdf) {
        message = portfolioInput.dataset.errorType || 'Please select a PDF file (.pdf).';
      } else if (file.size > maxBytes) {
        message = portfolioInput.dataset.errorSize || 'PDF file is too large.';
      }
    }

    portfolioInput.setCustomValidity(message);
    if (portfolioError) {
      portfolioError.textContent = message;
      portfolioError.hidden = !message;
    }
    return !message;
  };

  if (portfolioInput) {
    portfolioInput.addEventListener('change', validatePortfolio);
  }

  // Prevent accidental double submissions while uploading PDF
  const submitBtn = bidForm.querySelector('button[type="submit"]');
  const originalLabel = submitBtn ? submitBtn.textContent : '';

  bidForm.addEventListener('submit', (event) => {
    if (!validatePortfolio()) {
      event.preventDefault();
      if (portfolioInput) portfolioInput.reportValidity();
      return;
    }
    if (submitBtn) {
      submitBtn.disabled = true;
      if (submitBtn.dataset.submitting) {
        submitBtn.textContent = submitBtn.dataset.submitting;
      }
    }
  });

  window.addEventListener('pageshow', () => {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = originalLabel;
    }
  });
}
