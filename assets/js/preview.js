(() => {
  const key = 'maltson-design-preview';
  const choices = {
    fonts: ['classic', 'editorial', 'system'],
    palette: ['slate', 'paper', 'clay'],
    scheme: ['dark', 'light', 'system'],
  };
  let saved;
  try {
    saved = JSON.parse(localStorage.getItem(key));
  } catch {
    // The picker still works for this page if storage is unavailable.
  }

  const { dataset } = document.documentElement;
  for (const [name, allowed] of Object.entries(choices)) {
    dataset[name] = allowed.includes(saved?.[name]) ? saved[name] : allowed[0];
  }

  document.addEventListener('DOMContentLoaded', () => {
    const picker = document.getElementById('design-picker');
    const selects = Array.from(picker.querySelectorAll('select'));
    for (const select of selects) select.value = dataset[select.name];

    picker.addEventListener('change', () => {
      const settings = {};
      for (const { name, value } of selects) {
        dataset[name] = settings[name] = value;
      }
      try {
        localStorage.setItem(key, JSON.stringify(settings));
      } catch {
        // Applying a choice doesn't depend on saving it.
      }
    });
    picker.hidden = false;
  });
})();
