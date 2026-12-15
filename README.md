# nodecode-cyber

Ask [Nodecode Cyber v1](https://nodecode.ai/docs/cyber) about the text you have
selected in Pulsar.

Cyber v1 is an abliterated DeepSeek V4.1 Flash 1214 with 1M tokens of context,
served by Foresight Labs in the Netherlands with memory-only zero data
retention. It answers the OpenAI Chat Completions API shape at
`https://api.nodecode.ai/v1/chat/completions`.

## Usage

1. Select some text in the editor.
2. Run **Nodecode Cyber v1: Ask about selection** from the Command Palette
   (or press `Alt-Shift-Q`).
3. The answer appears in a notification; copy it from there.

## Setup

Get an API key at [nodecode.ai/account/keys](https://nodecode.ai/account/keys),
then open **Settings > Packages > nodecode-cyber** and paste it into
**Nodecode API Key**. (It can also come from the `NODECODE_API_KEY` environment
variable.)

## Settings

| Setting | Default | What it does |
| --- | --- | --- |
| Nodecode API Key | (empty) | Your `sk-nc-...` key. |
| Prompt prefix | `Explain this concisely:` | Text placed before the selection. Clear it to send the selection alone. |
| Max output tokens | 512 | Token budget for one answer. |

## Privacy

The selected text is sent to `api.nodecode.ai` to be answered. Nodecode keeps
no logs of prompts or answers (memory-only zero data retention).

## License

MIT.
