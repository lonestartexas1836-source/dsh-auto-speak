# dsh-auto-speak

Reads every finished reply in **DeepSeek Harness** aloud, automatically, using your computer's built-in voice.

- **Local only.** It uses the browser's built-in `speechSynthesis`. No internet, no cloud voices, no API keys.
- **Skips code.** Code blocks, inline code and tool output are not read. Only the reply text is.
- **Gets out of your way.** Speech stops when you send a new message, press Return in the message box, or click the microphone button.

Tested on DeepSeek Harness Desktop 0.2.2-rc.5 on an Apple-silicon Mac, with a local model served by LM Studio.

## Install

1. Read `client.js` first. It's about 120 lines and easy to check. Please don't install code you haven't looked at.
2. In DeepSeek Harness, open **Plugins → Add plugin** and add this repository (or a downloaded copy of this folder).
3. Quit Harness completely and open it again.
4. Ask something short, like "Tell me a fun fact", and listen when the reply finishes.

## Turn it off

Open **Plugins**, find **Auto-speak**, and switch it off. Or remove it from the same page.

## How it works

While Harness is working on a reply, the message box shows a **Stop generating** button. When the reply is done, that button switches back to **Send message**. The plugin watches for that switch, finds the newest reply on the page, strips out code and tool output, and reads the rest aloud in sentence-sized pieces.

## Known limits

- **It depends on Harness's screen layout.** It looks for the "Stop generating" / "Send message" buttons and for the reply text on the page. A Harness update that renames or restructures these could stop it working. If that happens, the selectors near the top of `client.js` are the place to look.
- **You can't stop it by voice.** Saying "stop" does nothing. Use Return, send a message, or click the microphone.
- **One voice.** It uses your system's default voice. A voice and speed setting would be a nice improvement.
- **The on/off switch is the plugin switch.** There's no separate settings page yet.

## Ideas for improvement

Pull requests welcome:

- Use an official Harness client event for "reply finished" instead of watching buttons, if one becomes documented.
- Voice, speed and language settings.
- A small "stop speaking" button in the message box.
- Testing on Windows and on the web version (`dsh web`).

## License

MIT, see `LICENSE`.
