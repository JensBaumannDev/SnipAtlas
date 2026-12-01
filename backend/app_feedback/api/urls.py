"""URLs for sending requests and listing your own."""

from django.urls import URLPattern, path

from .views import FormTokenView, MyRequestListView, RequestCreateView

urlpatterns: list[URLPattern] = [
    path('requests/', RequestCreateView.as_view(), name='request-create'),
    path('requests/form-token/', FormTokenView.as_view(), name='request-form-token'),
    path('me/requests/', MyRequestListView.as_view(), name='my-requests'),
]
