from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import (
    AdminUserListView,
    CurrentUserView,
    MembershipViewSet,
    ChamaViewSet,
    MemberAccountCreateView,
    ContributionViewSet,
    ContributionCreateView,
    LoanViewSet,
    LoanCreateView,
    LoanReviewView,
    AccountViewSet,
    MemberContributionPaymentView,
    MemberContributionSubmitView,
    CashContributionReviewView,
    AdminChamaCreateView,
    AdminChairpersonCreateView,
    MpesaCallbackView,
)

router = DefaultRouter()

router.register('members', MembershipViewSet, basename='members')
router.register('chamas', ChamaViewSet, basename='chamas')
router.register('contributions', ContributionViewSet, basename='contributions')
router.register('loans', LoanViewSet, basename='loans')
router.register('accounts', AccountViewSet, basename='accounts')

urlpatterns = [
path(
    'mpesa/callback/',
    MpesaCallbackView.as_view(),
    name='mpesa-callback'
),

    path(
        'admin/users/',
        AdminUserListView.as_view(),
        name='admin-users',
    ),

    path(
        'admin/chamas/',
        AdminChamaCreateView.as_view(),
        name='admin-create-chama'
    ),
    path(
        'admin/chairpersons/',
        AdminChairpersonCreateView.as_view(),
        name='admin-create-chairperson'
    ),
    path(
        'contributions/submit/',
        MemberContributionSubmitView.as_view(),
        name='member-contribution-submit'
    ),
    path(
        'contributions/<int:pk>/submit-payment/',
        MemberContributionPaymentView.as_view(),
        name='submit-member-payment'
    ),
    path(
        'contributions/<int:pk>/cash-review/',
        CashContributionReviewView.as_view(),
        name='review-cash-contribution'
    ),
    path(
        'contributions/create/',
        ContributionCreateView.as_view(),
        name='create-contribution'
    ),

    path('loans/create/', LoanCreateView.as_view(), name='create-loan'),
    path('loans/<int:pk>/review/', LoanReviewView.as_view(), name='review-loan'),

    path('create-account/', MemberAccountCreateView.as_view(), name='create-member-account'),
    path('auth/me/', CurrentUserView.as_view(), name='current-user'),

    path('', include(router.urls)),
]
