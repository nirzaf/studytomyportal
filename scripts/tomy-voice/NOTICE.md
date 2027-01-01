# Server-only synthesis dependencies

The repo distributes Studytomy scripts, original dialogue and resulting speech. It does not redistribute model weights, the audition runtime or a container. Retain third-party notices with the server installation. Review terms again before changing models, voice sources or distributing an image.

* [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) weights are Apache-2.0. The [ONNX release](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0) supplies the quantised model and stock voices. [kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx) and ONNX Runtime are MIT. Use only the stock bf_emma preset.
* [Ming Q8_0 weights](https://huggingface.co/audio-cpp/Ming-3.0-TTS-0.5B-GGUF/blob/2eb8d37c7f10672e69c8aa33091baa04c461b66c/LICENSE) are MIT, copyright 2025 inclusionAI. The independent [audio.cpp runtime](https://github.com/0xShug0/audio.cpp/blob/24bcf6a85d8f731531bceea46b3fbffc1087b360/LICENSE) is Apache-2.0, copyright 2026 ShugoAI LLC. Both are audition-only. No cloning, uploaded reference speech or student data.
* Keep the Debian copyright files and wheel metadata, including the GPL notices for eSpeak NG and phonemizer and the applicable FFmpeg build licences. The Python environment is separate from all three web applications.
