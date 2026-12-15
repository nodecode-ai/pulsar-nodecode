'use strict';

const { CompositeDisposable } = require('atom');
const https = require('https');

const HOST = 'api.nodecode.ai';
const PATH = '/v1/chat/completions';

// Post one prompt to the Nodecode Cyber v1 chat completions API and resolve
// with the model's answer text.
function askNodecode(prompt, apiKey, maxTokens) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify({
      model: 'nodecode-cyber-v1',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: maxTokens,
    });

    const request = https.request(
      {
        hostname: HOST,
        path: PATH,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(body),
          Authorization: 'Bearer ' + apiKey,
        },
        timeout: 180000,
      },
      (response) => {
        let data = '';
        response.setEncoding('utf8');
        response.on('data', (chunk) => { data += chunk; });
        response.on('end', () => {
          let parsed;
          try {
            parsed = JSON.parse(data);
          } catch (error) {
            reject(new Error('Unexpected answer from Nodecode (HTTP ' + response.statusCode + ')'));
            return;
          }
          if (response.statusCode !== 200) {
            const detail = parsed && parsed.error && parsed.error.message;
            reject(new Error(detail || ('HTTP ' + response.statusCode)));
            return;
          }
          const message = parsed.choices && parsed.choices[0] && parsed.choices[0].message;
          resolve(String((message && message.content) || '').trim());
        });
      }
    );

    request.on('timeout', () => request.destroy(new Error('timed out')));
    request.on('error', reject);
    request.write(body);
    request.end();
  });
}

module.exports = {
  config: {
    apiKey: {
      title: 'Nodecode API Key',
      type: 'string',
      default: '',
      description: 'A key from https://nodecode.ai/account/keys. Leave empty to read NODECODE_API_KEY from the environment.',
    },
    prompt: {
      title: 'Prompt prefix',
      type: 'string',
      default: 'Explain this concisely:',
      description: 'Text placed before the selection. Clear it to send the selection alone.',
    },
    maxTokens: {
      title: 'Max output tokens',
      type: 'integer',
      default: 512,
      minimum: 1,
    },
  },

  activate() {
    this.subscriptions = new CompositeDisposable();
    this.subscriptions.add(
      atom.commands.add('atom-workspace', {
        'nodecode-cyber:ask': () => this.askAboutSelection(),
      })
    );
  },

  deactivate() {
    if (this.subscriptions) {
      this.subscriptions.dispose();
    }
  },

  async askAboutSelection() {
    const editor = atom.workspace.getActiveTextEditor();
    if (!editor) {
      atom.notifications.addWarning('Nodecode Cyber v1: open a file first.');
      return;
    }
    const text = (editor.getSelectedText() || '').trim();
    if (!text) {
      atom.notifications.addWarning('Nodecode Cyber v1: select some text first.');
      return;
    }
    const apiKey = String(atom.config.get('nodecode-cyber.apiKey') || process.env.NODECODE_API_KEY || '').trim();
    if (!apiKey) {
      atom.notifications.addError('Nodecode Cyber v1: add an API key in Settings > Packages > nodecode-cyber (nodecode.ai/account/keys).', { dismissable: true });
      return;
    }
    const prefix = String(atom.config.get('nodecode-cyber.prompt') || '').trim();
    const prompt = prefix ? prefix + '\n\n' + text : text;
    const pending = atom.notifications.addInfo('Nodecode Cyber v1 is thinking...', { dismissable: true });
    try {
      const answer = await askNodecode(prompt, apiKey, atom.config.get('nodecode-cyber.maxTokens'));
      pending.dismiss();
      atom.notifications.addSuccess('Nodecode Cyber v1', { detail: answer, dismissable: true });
    } catch (error) {
      pending.dismiss();
      atom.notifications.addError('Nodecode Cyber v1: ' + error.message, { dismissable: true });
    }
  },
};
