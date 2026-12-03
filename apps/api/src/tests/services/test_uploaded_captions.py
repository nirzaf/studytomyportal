import pytest

from src.services.courses.activities import caption_storage


def test_uploaded_webvtt_preserves_cue_text_and_normalizes_line_endings():
    raw = (
        "\ufeffWEBVTT\r\n\r\nNOTE teacher note\r\n\r\n"
        "intro\r\n00:00.000 --> 00:02.000 align:start\r\n<b>One half</b>\r\n\r\n"
        "00:00:02.000 --> 00:00:06.000\r\nTwo quarters\r\n"
    )
    assert caption_storage.validate_uploaded_webvtt(raw.encode()) == (
        raw.removeprefix("\ufeff").replace("\r\n", "\n").encode()
    )


@pytest.mark.parametrize("raw", [
    b"\xff",
    b"00:00.000 --> 00:02.000\nNo header\n",
    b"WEBVTT\n00:00.000 --> 00:02.000\nNo separator\n",
    b"WEBVTT\n\nNOTE No cues\n",
    b"WEBVTT\n\n00:00.000 --> 00:00.000\nZero-length cue\n",
    b"WEBVTT\n\n00:60.000 --> 00:61.000\nInvalid seconds\n",
    b"WEBVTT\n\n00:00.000 --> 00:02.000\n",
    b"WEBVTT\n\n00:03.000 --> 00:04.000\nLater\n\n00:00.000 --> 00:01.000\nEarlier\n",
    b"WEBVTT\n\n00:00.000 --> 00:02.000\nText\x00\n",
    b"WEBVTT\n\n00:00.000 --> 00:02.000\nText\n\nMalformed trailing cue\n",
])
def test_uploaded_webvtt_rejects_malformed_tracks(raw):
    with pytest.raises(ValueError):
        caption_storage.validate_uploaded_webvtt(raw)


def test_uploaded_webvtt_rejects_oversized_tracks(monkeypatch):
    monkeypatch.setattr(caption_storage, "MAX_UPLOADED_VTT_BYTES", 12)
    with pytest.raises(ValueError, match="too large"):
        caption_storage.validate_uploaded_webvtt(b"WEBVTT\n\n00:00.000 --> 00:02.000\nText\n")


def test_uploaded_caption_generation_is_bound_to_current_video_and_preserves_legacy_tracks():
    generation = "1" * 32
    captions = {"enabled": True, "languages": [
        {"code": "en", "status": "ready", "source": "upload",
         "storage_generation": generation, "storage_filename": "original.mp4"},
        {"code": "ta", "status": "ready"},
    ]}
    assert caption_storage.ready_caption_path(captions, "original.mp4", "en") == f"captions/{generation}/en.vtt"
    assert caption_storage.ready_caption_path(captions, "replacement.mp4", "en") is None
    assert caption_storage.ready_caption_path(captions, "original.mp4", "ta") == "captions/ta.vtt"
