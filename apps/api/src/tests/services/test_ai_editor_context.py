from src.services.ai.editor import _content_window, _history_for_model


def test_long_page_window_contains_selection_and_surrounding_text():
    page = "a" * 5000 + " preceding | selected phrase | following " + "b" * 5000
    window = _content_window(page, "selected phrase")
    assert "preceding | selected phrase | following" in window
    assert len(window) <= 4000


def test_page_without_unambiguous_selection_keeps_both_edges():
    page = "Introduction " + "same " * 2000 + " Conclusion"
    for selection in (None, "unavailable", "same"):
        window = _content_window(page, selection)
        assert window.startswith("Introduction") and window.endswith("Conclusion")
        assert len(window) <= 4000


def test_model_history_compacts_older_drafts_without_mutating_saved_history():
    first = "Here is a draft. <<<CONTENT>>>OLD JSON<<<END_CONTENT>>> Review it."
    latest = "Revision <<<CONTENT>>>LATEST JSON<<<END_CONTENT>>>"
    prompt = "Keep the <<<CONTENT>>> marker"
    history = [
        {"role": "model", "content": first},
        {"role": "user", "content": prompt},
        {"role": "model", "content": latest},
    ]
    compacted = _history_for_model(history)
    assert "OLD JSON" not in compacted[0]["content"]
    assert "Here is a draft." in compacted[0]["content"]
    assert "Review it." in compacted[0]["content"]
    assert compacted[1:] == history[1:]
    assert history[0]["content"] == first
