import { readability, formulas, formatFormula, frequentWords, brandIdeas } from './model-free-helpers.mjs';

const mount = document.createElement('section');
mount.className = 'section tool-guide-section';
document.querySelector('main').append(mount);
const read = location.pathname.endsWith('/word-counter.html');
const brand = location.pathname.endsWith('/random-username-generator.html');
mount.innerHTML = brand ? `<h2>Business name and slogan ideas</h2>
  <p>Template-based ideas. Check trademarks and name availability before using one.</p>
  <form><label>Business topic <input name="topic" maxlength="40" required></label>
  <label for="brand-style">Style</label><select id="brand-style" name="style"><option value="classic">Classic</option><option value="modern">Modern</option></select>
  <div class="tool-actions"><button class="button primary">Generate ideas</button>
  <button class="button secondary" type="button" data-sample>Try a business sample</button></div>
  <output aria-live="polite"></output><ul data-ideas></ul></form>` : read ? `<h2>English readability checker</h2>
  <p>Scores estimate reading difficulty. Short samples and unusual names can skew results.</p>
  <form><label>English prose <textarea maxlength="20000" rows="5" required></textarea></label>
  <div class="tool-actions"><button class="button primary">Check readability</button>
  <button class="button secondary" type="button" data-sample>Try a sample</button></div>
  <output aria-live="polite"></output><p><strong>Most frequent words</strong></p><ul data-frequency></ul></form>` : `<h2>Spreadsheet formula helper</h2>
  <p>Use these examples in Excel or Google Sheets. Adjust the cell ranges to match your sheet.</p>
  <form><label for="helper-task">Task</label><select id="helper-task" name="task"></select>
  <label for="helper-separator">Argument separator</label><select id="helper-separator" name="separator"><option value=",">Comma</option><option value=";">Semicolon</option></select>
  <label>Formula <input name="formula" readonly></label><p data-explanation></p>
  <button class="button secondary" type="button" data-copy>Copy formula</button>
  <output aria-live="polite"></output></form>`;

const form = mount.querySelector('form');
const status = form.querySelector('output');
if (brand) {
  const username = document.querySelector('#exactToolForm');
  const result = username.querySelector('#username-result');
  const note = username.querySelector('#toolStatus');
  const generate = username.querySelector('[type=submit]');
  const copyUsername = username.querySelector('[data-copy-username]');
  const adjectives = ['bright', 'cosmic', 'quiet', 'rapid', 'golden', 'neon', 'clever', 'fresh'];
  const nouns = ['pixel', 'pilot', 'maker', 'orbit', 'signal', 'river', 'spark', 'format'];
  generate.disabled = false;
  username.onsubmit = event => {
    event.preventDefault();
    const values = crypto.getRandomValues(new Uint32Array(3));
    result.value = adjectives[values[0] % adjectives.length] + '_' + nouns[values[1] % nouns.length] + '_' + (100 + values[2] % 900);
    copyUsername.disabled = false;
    note.textContent = 'Username generated. Check availability before using it.';
    window.dispatchEvent(new CustomEvent('formatnest:tool-complete', { detail: { tool: 'random-username-generator' } }));
  };
  username.onreset = () => {
    copyUsername.disabled = true;
    note.textContent = 'Ready to generate a username.';
  };
  copyUsername.onclick = async () => {
    try {
      await navigator.clipboard.writeText(result.value);
      note.textContent = 'Username copied.';
    } catch {
      result.select();
      note.textContent = 'Copy the selected username manually.';
    }
  };
  form.querySelector('[data-sample]').onclick = () => {
    form.elements.topic.value = 'Cedar';
    form.requestSubmit();
  };
  form.onsubmit = event => {
    event.preventDefault();
    const list = form.querySelector('[data-ideas]');
    list.replaceChildren();
    try {
      for (const { name, slogan } of brandIdeas(form.elements.topic.value, form.elements.style.value)) {
        const item = document.createElement('li');
        item.textContent = name + ': ' + slogan + ' ';
        const copy = document.createElement('button');
        copy.type = 'button';
        copy.className = 'button secondary';
        copy.textContent = 'Copy';
        copy.setAttribute('aria-label', 'Copy ' + name);
        copy.onclick = async () => {
          try {
            await navigator.clipboard.writeText(name + ': ' + slogan);
            status.textContent = 'Idea copied.';
          } catch {
            status.textContent = 'Clipboard unavailable. Select the idea and copy it manually.';
          }
        };
        item.append(copy);
        list.append(item);
      }
      status.textContent = 'Four ideas ready.';
    } catch (error) {
      status.textContent = error.message;
    }
  };
} else if (read) {
  const input = form.querySelector('textarea');
  const frequency = form.querySelector('[data-frequency]');
  const clear = () => {
    status.textContent = '';
    frequency.replaceChildren();
  };
  form.querySelector('[data-sample]').onclick = () => {
    input.value = 'A short sentence can be easy to read. Familiar words help readers follow the main idea.';
    clear();
    input.focus();
  };
  input.oninput = clear;
  form.onsubmit = event => {
    event.preventDefault();
    clear();
    try {
      const result = readability(input.value);
      for (const { word, count, percent } of frequentWords(input.value)) {
        const item = document.createElement('li');
        item.textContent = `${word}: ${count} (${percent.toFixed(1)}%)`;
        frequency.append(item);
      }
      status.textContent = `Reading ease: ${result.ease.toFixed(1)} (higher is easier). Estimated US grade: ${Math.max(0, result.grade).toFixed(1)}. ${result.words} words, ${result.sentences} sentences.`;
    } catch (error) {
      status.textContent = error.message;
    }
  };
} else {
  const { task, separator, formula } = form.elements;
  for (const [index, [name]] of formulas.entries()) task.add(new Option(name, index));
  const display = () => {
    formula.value = formatFormula(Number(task.value), separator.value);
    form.querySelector('[data-explanation]').textContent = formulas[task.value][2];
    status.textContent = '';
  };
  form.onchange = display;
  form.onsubmit = event => event.preventDefault();
  form.querySelector('[data-copy]').onclick = async () => {
    try {
      await navigator.clipboard.writeText(formula.value);
      status.textContent = 'Formula copied.';
    } catch {
      formula.select();
      status.textContent = 'Select and copy the formula manually.';
    }
  };
  display();
}
