"""
Split Corrector Service

Responsible for repairing prices that Yahoo only partly adjusted for a stock split.
Single responsibility: Correction of known upstream split errors.
"""

import logging
import math
from typing import Any, NamedTuple

logger = logging.getLogger(__name__)

PRICE_COLUMNS = ['Open', 'High', 'Low', 'Close']


class SplitError(NamedTuple):
    """A split that Yahoo applied only from first_adjusted_date onwards."""
    first_adjusted_date: str
    ratio: float  # New shares per old share, as recorded by Yahoo


# Listed by hand, because a rule that guesses splits from price jumps would also
# rewrite real crashes.
KNOWN_SPLIT_ERRORS = {
    '0050.TW': SplitError('2014-01-02', 4),
    '0052.TW': SplitError('2025-11-17', 7),
    '00631L.TW': SplitError('2015-01-05', 22),
    '00663L.TW': SplitError('2025-06-02', 7),
    '00715L.TW': SplitError('2025-12-01', 0.5),
    '8227.T': SplitError('2026-02-18', 3),
}


class SplitCorrector:
    """
    Service for repairing known split errors in Yahoo price history.

    Examples:
        >>> corrector = SplitCorrector()
        >>> hist = corrector.correct(hist, '0050.TW')
    """

    def correct(self, hist: Any, symbol: str) -> Any:
        """
        Adjust the days before a known split error to match the days after it.

        Nothing changes when the break is not visible: either Yahoo has repaired
        it, or the range has no days on one side to compare.

        Args:
            hist: pandas DataFrame with historical data (OHLCV)
            symbol: Stock ticker symbol

        Returns:
            Corrected copy, or the same DataFrame when nothing needs correcting
        """
        error = KNOWN_SPLIT_ERRORS.get(symbol.upper())
        if error is None:
            return hist

        is_before = hist.index.strftime('%Y-%m-%d') < error.first_adjusted_date
        closes_before = hist.loc[is_before, 'Close'].dropna()
        closes_after = hist.loc[~is_before, 'Close'].dropna()
        if closes_before.empty or closes_after.empty:
            return hist
        if not self._has_break(closes_before.iloc[-1], closes_after.iloc[0], error.ratio):
            return hist

        logger.debug(f"Correcting split of {symbol} before {error.first_adjusted_date}")
        corrected = hist.astype({column: float for column in [*PRICE_COLUMNS, 'Volume']})
        corrected.loc[is_before, PRICE_COLUMNS] /= error.ratio
        corrected.loc[is_before, 'Volume'] *= error.ratio
        return corrected

    @staticmethod
    def _has_break(close_before: float, close_after: float, ratio: float) -> bool:
        """Tell whether the price step is closer to the split ratio than to no step."""
        if close_before <= 0 or close_after <= 0:
            return False
        step = math.log(close_before / close_after)
        return abs(step - math.log(ratio)) < abs(step)
