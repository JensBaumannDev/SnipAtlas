"""Views for sending and reading requests."""

from django.db.models import QuerySet
from rest_framework import generics, status
from rest_framework.permissions import AllowAny
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle, UserRateThrottle

from app_feedback.form_token import is_filled_in_human_time, issue_form_token
from core.mail import mail_language
from core.throttling import RequestRateThrottle

from .serializers import KIND_SERIALIZERS, MyRequestSerializer, SuggestionSerializer


def sent_kind(data: object) -> object:
    """Return the kind from the request data, or None."""
    return data.get('kind') if isinstance(data, dict) else None


def is_bot(data: object) -> bool:
    """Return whether the honeypot was filled or the form was sent too fast or without token."""
    if not isinstance(data, dict):
        return False
    return bool(data.get('website')) or not is_filled_in_human_time(data.get('form_token'))


class FormTokenView(generics.GenericAPIView):
    """Hand out a signed token with the time the request form was opened."""

    permission_classes = (AllowAny,)

    def get(self, request: Request) -> Response:
        """Return a new token that is never cached."""
        response = Response({'token': issue_form_token()})
        response['Cache-Control'] = 'no-store'
        return response


class RequestCreateView(generics.CreateAPIView):
    """Send a request as user or guest."""

    permission_classes = (AllowAny,)
    throttle_classes = (AnonRateThrottle, UserRateThrottle, RequestRateThrottle)

    def get_serializer_class(self) -> type[SuggestionSerializer]:
        """Return the serializer for the sent kind."""
        kind = sent_kind(self.request.data)
        if not isinstance(kind, str):
            return SuggestionSerializer
        return KIND_SERIALIZERS.get(kind, SuggestionSerializer)

    def create(self, request: Request, *args: object, **kwargs: object) -> Response:
        """Answer bots as if it worked, otherwise save the request."""
        if is_bot(request.data):
            return Response({'id': None}, status=status.HTTP_201_CREATED)
        return super().create(request, *args, **kwargs)

    def perform_create(self, serializer: SuggestionSerializer) -> None:
        """Save the request with the user if logged in and the request language."""
        user = self.request.user
        serializer.save(user=user if user.is_authenticated else None, language=mail_language())


class MyRequestListView(generics.ListAPIView):
    """List the requests of the logged-in user."""

    serializer_class = MyRequestSerializer

    def get_queryset(self) -> QuerySet:
        """Return the requests of the logged-in user."""
        return self.request.user.suggestions.all()
