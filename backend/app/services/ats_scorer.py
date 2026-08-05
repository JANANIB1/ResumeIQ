import re
from collections import Counter


# Common English stop-words to exclude from keyword matching
_STOP_WORDS = {
    "a", "an", "the", "and", "or", "but", "in", "on", "at", "to", "for",
    "of", "with", "by", "from", "is", "are", "was", "were", "be", "been",
    "being", "have", "has", "had", "do", "does", "did", "will", "would",
    "could", "should", "may", "might", "shall", "can", "need", "must",
    "we", "you", "they", "he", "she", "it", "i", "our", "your", "their",
    "this", "that", "these", "those", "as", "if", "not", "no", "so", "up",
    "out", "about", "into", "over", "after", "also", "than", "then", "when",
    "there", "what", "which", "who", "all", "any", "each", "both", "more",
    "most", "other", "some", "such", "only", "own", "same", "few", "very",
    "just", "because", "while", "during", "through", "between", "how",
}


def _tokenize(text: str) -> Counter:
    """Lowercase, strip punctuation, split into words, remove stop-words."""
    words = re.findall(r"[a-zA-Z0-9]+(?:[+#._-][a-zA-Z0-9]+)*", text.lower())
    return Counter(w for w in words if w not in _STOP_WORDS and len(w) > 1)


def _extract_ngrams(tokens: list[str], n: int) -> set[str]:
    return {" ".join(tokens[i : i + n]) for i in range(len(tokens) - n + 1)}


def compute_keyword_overlap(
    resume_text: str,
    job_description: str,
) -> tuple[int, list[str], list[str]]:
    """
    Return (ats_score, matching_keywords, missing_keywords).

    Scoring logic:
    - Unigram match contributes up to 70 points
    - Bigram (two-word phrase) match contributes up to 30 points
    Combined and capped at 100.
    """
    resume_tokens = _tokenize(resume_text)
    jd_tokens = _tokenize(job_description)

    # --- Unigram overlap ---
    jd_words = set(jd_tokens.keys())
    resume_words = set(resume_tokens.keys())

    matched_words = jd_words & resume_words
    missing_words = jd_words - resume_words

    unigram_score = (
        round((len(matched_words) / len(jd_words)) * 70) if jd_words else 0
    )

    # --- Bigram overlap ---
    jd_word_list = list(jd_tokens.keys())
    resume_word_list = list(resume_tokens.keys())

    jd_bigrams = _extract_ngrams(jd_word_list, 2)
    resume_bigrams = _extract_ngrams(resume_word_list, 2)
    matched_bigrams = jd_bigrams & resume_bigrams

    bigram_score = (
        round((len(matched_bigrams) / len(jd_bigrams)) * 30) if jd_bigrams else 0
    )

    ats_score = min(unigram_score + bigram_score, 100)

    # Return up to 20 most relevant keywords in each category
    matching = sorted(matched_words)[:20]
    missing = sorted(missing_words)[:20]

    return ats_score, matching, missing
