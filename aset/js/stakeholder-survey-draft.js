(function () {
  'use strict';

  var form = document.getElementById('survey-form');
  var notice = document.getElementById('draft-notice');
  var key = form.getAttribute('data-draft-key');
  var questions = Array.prototype.slice.call(form.querySelectorAll('[data-question]'));
  var storage;

  function warn(message) {
    notice.textContent = message;
    notice.hidden = false;
  }

  function controls(question) {
    return Array.prototype.slice.call(question.querySelectorAll('input[name], select[name], textarea[name]'));
  }

  function capture() {
    var saved = {};
    questions.forEach(function (question) {
      saved[question.getAttribute('data-question-id')] = {
        hash: question.getAttribute('data-question-hash'),
        controls: controls(question).map(function (control) {
          return {
            name: control.name,
            type: control.type,
            value: control.value,
            checked: control.type === 'radio' || control.type === 'checkbox' ? control.checked : false
          };
        })
      };
    });
    return { version: 1, questions: saved };
  }

  function restore(question, saved) {
    var current = controls(question);
    if (!saved || !question.getAttribute('data-question-hash') ||
        saved.hash !== question.getAttribute('data-question-hash') ||
        !Array.isArray(saved.controls) || saved.controls.length !== current.length) {
      return false;
    }

    var valid = current.every(function (control, index) {
      var value = saved.controls[index];
      if (!value || value.name !== control.name || value.type !== control.type ||
          typeof value.value !== 'string' || typeof value.checked !== 'boolean') {
        return false;
      }
      if (control.type === 'radio' || control.type === 'checkbox') {
        return value.value === control.value;
      }
      if (control.tagName === 'SELECT') {
        return Array.prototype.some.call(control.options, function (option) {
          return option.value === value.value;
        });
      }
      return true;
    });
    if (!valid) return false;

    current.forEach(function (control, index) {
      var value = saved.controls[index];
      if (control.type === 'radio' || control.type === 'checkbox') {
        control.checked = value.checked;
      } else {
        control.value = value.value;
      }
    });
    return true;
  }

  function save() {
    try {
      storage.setItem(key, JSON.stringify(capture()));
    } catch (error) {
      warn('Draft could not be saved in this browser tab. Your unsent answers may be lost if you leave or refresh this page.');
    }
  }

  try {
    storage = window.sessionStorage;
    var raw = storage.getItem(key);
    if (raw && form.getAttribute('data-server-answers') !== 'Y') {
      var draft = JSON.parse(raw);
      if (!draft || draft.version !== 1 || !draft.questions || typeof draft.questions !== 'object' ||
          Array.isArray(draft.questions)) {
        throw new Error('Invalid draft');
      }
      var changed = Object.keys(draft.questions).length !== questions.length;
      questions.forEach(function (question) {
        var id = question.getAttribute('data-question-id');
        if (!restore(question, draft.questions[id])) changed = true;
      });
      if (changed) {
        warn('Some survey questions have changed. Answers for changed or removed questions were not restored; please review your answers.');
      }
    }
    save();
  } catch (error) {
    warn('Draft storage is unavailable or the saved draft could not be read. Your unsent answers may be lost if you leave or refresh this page.');
  }

  form.addEventListener('input', save);
  form.addEventListener('change', save);
}());
