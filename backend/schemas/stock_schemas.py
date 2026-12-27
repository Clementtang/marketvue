from marshmallow import Schema, fields, validate, validates, ValidationError, validates_schema
from datetime import date, datetime, timedelta, timezone

from constants import MAX_BATCH_SYMBOLS, MAX_HISTORY_DAYS


def _validate_not_in_future(value: date, label: str) -> None:
    """
    Reject dates that have not started anywhere in the world yet.

    Browsers send the user's local date, and time zones run up to 14 hours
    ahead of UTC, so "today" for the user can be tomorrow in UTC.
    """
    latest = datetime.now(timezone.utc).date() + timedelta(days=1)
    if value > latest:
        raise ValidationError(f'{label} cannot be in the future')


def _validate_start_date(value: date) -> None:
    # Prevent querying too far in the past (performance/abuse prevention).
    # Together with the end date limit this also caps the length of a range.
    earliest = datetime.now(timezone.utc).date() - timedelta(days=MAX_HISTORY_DAYS)
    if value < earliest:
        raise ValidationError('Start date cannot be more than 20 years ago')
    _validate_not_in_future(value, 'Start date')


class StockDataRequestSchema(Schema):
    """Schema for stock data request validation"""
    symbol = fields.Str(
        required=True,
        validate=validate.Length(min=1, max=10),
        error_messages={'required': 'Stock symbol is required'}
    )
    start_date = fields.Date(
        required=True,
        format='%Y-%m-%d',
        error_messages={'required': 'Start date is required'}
    )
    end_date = fields.Date(
        required=True,
        format='%Y-%m-%d',
        error_messages={'required': 'End date is required'}
    )

    @validates('symbol')
    def validate_symbol(self, value):
        """Validate stock symbol format"""
        # Allow alphanumeric, dots, hyphens, and carets (for indices like ^GSPC)
        allowed_chars = set('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.-^')
        if not all(c in allowed_chars for c in value.upper()):
            raise ValidationError(
                'Invalid stock symbol format. Only letters, numbers, dots, hyphens, and carets allowed.'
            )

        # Additional length check
        if len(value) > 10:
            raise ValidationError('Stock symbol cannot exceed 10 characters')

        return value.upper()

    @validates('start_date')
    def validate_start_date(self, value):
        """Validate start date"""
        _validate_start_date(value)
        return value

    @validates('end_date')
    def validate_end_date(self, value):
        """Validate end date"""
        _validate_not_in_future(value, 'End date')
        return value

    @validates_schema
    def validate_date_range(self, data, **kwargs):
        """Validate date range"""
        if 'start_date' in data and 'end_date' in data:
            if data['end_date'] < data['start_date']:
                raise ValidationError(
                    {'end_date': ['End date must be after start date']}
                )


class BatchStocksRequestSchema(Schema):
    """Schema for batch stock request validation"""
    symbols = fields.List(
        fields.Str(validate=validate.Length(min=1, max=10)),
        required=True,
        validate=validate.Length(min=1, max=MAX_BATCH_SYMBOLS),
        error_messages={
            'required': 'Symbols list is required',
            'max': f'Maximum {MAX_BATCH_SYMBOLS} stocks allowed in batch request'
        }
    )
    start_date = fields.Date(
        format='%Y-%m-%d',
        load_default=None,
        allow_none=True
    )
    end_date = fields.Date(
        format='%Y-%m-%d',
        load_default=None,
        allow_none=True
    )

    @validates('symbols')
    def validate_symbols(self, value):
        """Validate each symbol in the list"""
        allowed_chars = set('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.-^')

        for symbol in value:
            if not symbol:
                raise ValidationError('Empty symbol not allowed')

            if not all(c in allowed_chars for c in symbol.upper()):
                raise ValidationError(
                    f'Invalid stock symbol format: {symbol}. '
                    'Only letters, numbers, dots, hyphens, and carets allowed.'
                )

            if len(symbol) > 10:
                raise ValidationError(f'Symbol too long: {symbol}')

        # Check for duplicates
        upper_symbols = [s.upper() for s in value]
        if len(upper_symbols) != len(set(upper_symbols)):
            raise ValidationError('Duplicate symbols not allowed')

        return upper_symbols

    @validates('start_date')
    def validate_start_date(self, value):
        """Validate start date if provided"""
        if value is not None:
            _validate_start_date(value)
        return value

    @validates('end_date')
    def validate_end_date(self, value):
        """Validate end date if provided"""
        if value is not None:
            _validate_not_in_future(value, 'End date')
        return value

    @validates_schema
    def validate_date_range(self, data, **kwargs):
        """Validate date range if both dates provided"""
        start = data.get('start_date')
        end = data.get('end_date')

        if start and end:
            if end < start:
                raise ValidationError(
                    {'end_date': ['End date must be after start date']}
                )


class StockDataPointSchema(Schema):
    """Schema for a single stock data point"""
    date = fields.Str()
    open = fields.Float()
    high = fields.Float()
    low = fields.Float()
    close = fields.Float()
    volume = fields.Int()


class StockDataResponseSchema(Schema):
    """Schema for stock data response"""
    symbol = fields.Str()
    data = fields.List(fields.Nested(StockDataPointSchema))
    current_price = fields.Float(allow_none=True)
    change = fields.Float(allow_none=True)
    change_percent = fields.Float(allow_none=True)


class BatchStocksResponseSchema(Schema):
    """Schema for batch stocks response"""
    stocks = fields.List(fields.Nested(StockDataResponseSchema))
    timestamp = fields.DateTime()
