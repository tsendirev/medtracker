def adherence(taken: int, skipped: int) -> int | None:
    """Процент принятых лекарств среди всех отметок."""
    total = taken + skipped
    if total == 0:
        return None
    return round(taken * 100 / total)
