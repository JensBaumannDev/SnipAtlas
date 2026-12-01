import pytest
from django.core import mail, signing
from django.urls import reverse
from pytest_django import DjangoAssertNumQueries
from rest_framework.response import Response
from rest_framework.test import APIClient
from rest_framework.throttling import AnonRateThrottle

from app_accounts.models import User
from app_feedback.form_token import MIN_SECONDS, SALT
from app_feedback.models import Suggestion

from .conftest import Clock

pytestmark = pytest.mark.django_db

TOKEN_URL = reverse('request-form-token')
SEND_URL = reverse('request-create')


def improvement_data(**changes: object) -> dict:
    data = {
        'kind': 'improvement',
        'area': 'feature',
        'idea': 'Eine Suche über alle Bereiche, die auch Aliase findet.',
        'email': 'guest@example.com',
    }
    return data | changes


def fetch_token(client: APIClient) -> str:
    return client.get(TOKEN_URL).json()['token']


def send(client: APIClient, data: object) -> Response:
    return client.post(SEND_URL, data, format='json')


def send_after(client: APIClient, clock: Clock, seconds: float) -> Response:
    token = fetch_token(client)
    clock.advance(seconds)
    return send(client, improvement_data(formToken=token))


def assert_discarded(response: Response) -> None:
    assert response.status_code == 201
    assert response.json() == {'id': None}
    assert not Suggestion.objects.exists()
    assert mail.outbox == []


# Token
@pytest.mark.usefixtures('clock')
def test_form_token_is_issued_without_login(api_client: APIClient) -> None:
    response = api_client.get(TOKEN_URL)
    assert response.status_code == 200
    assert list(response.json()) == ['token']
    assert signing.loads(response.json()['token'], salt=SALT) == 1_800_000_000.0


def test_form_token_is_not_cached(api_client: APIClient) -> None:
    assert 'no-store' in api_client.get(TOKEN_URL)['Cache-Control']


def test_form_token_is_issued_to_users(api_client: APIClient, user: User) -> None:
    api_client.force_login(user)
    assert api_client.get(TOKEN_URL).status_code == 200


def test_form_token_with_unknown_session_is_issued(api_client: APIClient) -> None:
    api_client.cookies['sessionid'] = 'invalid'
    assert api_client.get(TOKEN_URL).status_code == 200


def test_form_token_needs_no_database(
    api_client: APIClient, django_assert_num_queries: DjangoAssertNumQueries
) -> None:
    with django_assert_num_queries(0):
        api_client.get(TOKEN_URL)


def test_form_token_is_throttled(api_client: APIClient, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setitem(AnonRateThrottle.THROTTLE_RATES, 'anon', '1/hour')
    api_client.get(TOKEN_URL)
    response = api_client.get(TOKEN_URL)
    assert response.status_code == 429
    assert response.json()['code'] == 'throttled'


@pytest.mark.parametrize('method', ['post', 'put', 'patch', 'delete'])
def test_form_token_rejects_other_methods(api_client: APIClient, method: str) -> None:
    response = getattr(api_client, method)(TOKEN_URL)
    assert response.status_code == 405
    assert response.json() == {'code': 'method_not_allowed'}
    assert response['Allow'] == 'GET, HEAD, OPTIONS'


# Minimum time
def test_request_after_minimum_time_is_stored(api_client: APIClient, clock: Clock) -> None:
    response = send_after(api_client, clock, 60)
    assert response.status_code == 201
    assert response.json() == {'id': Suggestion.objects.get().pk}


def test_request_at_exactly_minimum_time_is_stored(api_client: APIClient, clock: Clock) -> None:
    assert MIN_SECONDS == 3
    response = send_after(api_client, clock, 3)
    assert response.status_code == 201
    assert Suggestion.objects.count() == 1


@pytest.mark.parametrize('seconds', [0, 2, 2.999])
def test_request_before_minimum_time_is_discarded(
    api_client: APIClient, clock: Clock, seconds: float
) -> None:
    assert_discarded(send_after(api_client, clock, seconds))


def test_fast_request_of_user_is_discarded(api_client: APIClient, user: User, clock: Clock) -> None:
    api_client.force_login(user)
    assert_discarded(send_after(api_client, clock, 1))


def test_fast_request_skips_validation(api_client: APIClient, clock: Clock) -> None:
    token = fetch_token(api_client)
    clock.advance(1)
    assert_discarded(send(api_client, {'kind': 'spam', 'formToken': token}))


def test_old_token_is_still_accepted(api_client: APIClient, clock: Clock) -> None:
    response = send_after(api_client, clock, 7 * 24 * 60 * 60)
    assert response.status_code == 201
    assert Suggestion.objects.count() == 1


# Missing or forged token
@pytest.mark.usefixtures('clock')
@pytest.mark.parametrize('token', ['', '   ', 'not-a-token', 123, None, ['a'], {'a': 1}])
def test_request_with_invalid_token_is_discarded(api_client: APIClient, token: object) -> None:
    assert_discarded(send(api_client, improvement_data(formToken=token)))


@pytest.mark.usefixtures('clock')
def test_request_without_token_is_discarded(api_client: APIClient) -> None:
    assert_discarded(send(api_client, improvement_data()))


def test_token_with_changed_signature_is_discarded(api_client: APIClient, clock: Clock) -> None:
    token = fetch_token(api_client)
    clock.advance(60)
    forged = token[:-1] + ('A' if token[-1] != 'A' else 'B')
    assert_discarded(send(api_client, improvement_data(formToken=forged)))


def test_token_with_earlier_time_but_wrong_key_is_discarded(
    api_client: APIClient, clock: Clock
) -> None:
    forged = signing.dumps(0.0, salt=SALT, key='attacker-key')
    clock.advance(60)
    assert_discarded(send(api_client, improvement_data(formToken=forged)))


def test_token_of_other_purpose_is_discarded(api_client: APIClient, clock: Clock) -> None:
    other = signing.dumps(0.0, salt='other.purpose')
    clock.advance(60)
    assert_discarded(send(api_client, improvement_data(formToken=other)))


def test_token_with_text_instead_of_time_is_discarded(api_client: APIClient, clock: Clock) -> None:
    signed_text = signing.dumps('yesterday', salt=SALT)
    clock.advance(60)
    assert_discarded(send(api_client, improvement_data(formToken=signed_text)))
