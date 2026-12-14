from django.db import models, transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.conf import settings
from decimal import Decimal, InvalidOperation
from rest_framework.decorators import action

from rest_framework import viewsets, generics, status
from django.contrib.auth.models import User
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import PermissionDenied
from .mpesa import initiate_stk_push
from .serializers import AdminUserListSerializer

from .models import Membership, Chama, Contribution, Loan, Account
from .serializers import (
    MembershipSerializer,
    ChamaSerializer,
    MemberAccountSerializer,
    ContributionSerializer,
    LoanSerializer,
    AccountSerializer,
    AdminChamaCreateSerializer,
    AdminChairpersonCreateSerializer, AdminChairpersonListSerializer,
)



class MembershipViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = MembershipSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user_chamas = Membership.objects.filter(
            user=self.request.user,
            status='Active'
        ).values_list('chama_id', flat=True)

        return Membership.objects.filter(
            chama_id__in=user_chamas
        ).distinct()

    @action(detail=True, methods=['patch'], url_path='update-status')
    def update_status(self, request, pk=None):
        membership = self.get_object()

        # Only an active Chairperson of this Chama can change member status.
        is_chairperson = Membership.objects.filter(
            user=request.user,
            chama=membership.chama,
            role='Chairperson',
            status='Active'
        ).exists()

        if not is_chairperson:
            return Response(
                {'detail': 'Only the active Chairperson can change member status.'},
                status=status.HTTP_403_FORBIDDEN
            )

        new_status = request.data.get('status')

        if new_status not in ['Active', 'Inactive']:
            return Response(
                {'detail': 'Status must be Active or Inactive.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        membership.status = new_status
        membership.save(update_fields=['status'])

        return Response({
            'message': f'Member status updated to {new_status}.',
            'member': MembershipSerializer(membership).data
        }, status=status.HTTP_200_OK)



class ChamaViewSet(viewsets.ModelViewSet):
    serializer_class = ChamaSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user_chamas = Membership.objects.filter(
            user=self.request.user,
            status='Active'
        ).values_list('chama_id', flat=True)

        return Chama.objects.filter(
            id__in=user_chamas
        ).distinct()

    def perform_update(self, serializer):
        chama = self.get_object()

        is_chairperson = Membership.objects.filter(
            user=self.request.user,
            chama=chama,
            role='Chairperson',
            status='Active'
        ).exists()

        if not is_chairperson:
            raise PermissionDenied(
                "Only an active Chairperson can update this Chama."
            )

        serializer.save()

    def perform_destroy(self, instance):
        is_chairperson = Membership.objects.filter(
            user=self.request.user,
            chama=instance,
            role='Chairperson',
            status='Active'
        ).exists()

        if not is_chairperson:
            raise PermissionDenied(
                "Only an active Chairperson can delete this Chama."
            )

        instance.delete()


class AdminChamaCreateView(generics.ListCreateAPIView):
    serializer_class = AdminChamaCreateSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        if not self.request.user.is_superuser:
            raise PermissionDenied(
                "Only a System Administrator can view all Chamas."
            )

        return Chama.objects.all().order_by('-date_created')

    def create(self, request, *args, **kwargs):
        if not request.user.is_superuser:
            raise PermissionDenied(
                "Only a System Administrator can create a Chama."
            )

        return super().create(request, *args, **kwargs)


class AdminChairpersonCreateView(generics.ListCreateAPIView):
    serializer_class = AdminChairpersonCreateSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        if not self.request.user.is_superuser:
            raise PermissionDenied(
                "Only a System Administrator can view Chairpersons."
            )

        return Membership.objects.filter(
            role='Chairperson'
        ).select_related('user', 'chama').order_by('-date_joined')

    def get_serializer_class(self):
        if self.request.method == 'GET':
            return AdminChairpersonListSerializer

        return AdminChairpersonCreateSerializer

    def create(self, request, *args, **kwargs):
        if not request.user.is_superuser:
            raise PermissionDenied(
                "Only a System Administrator can create Chairperson accounts."
            )

        return super().create(request, *args, **kwargs)


class MemberAccountCreateView(generics.CreateAPIView):
    queryset = Membership.objects.all()
    serializer_class = MemberAccountSerializer
    permission_classes = [IsAuthenticated]

    def perform_create(self, serializer):
        chama = serializer.validated_data['chama']
        role = serializer.validated_data.get('role', 'Member')

        # Only a system administrator can create another Chairperson.
        if role == 'Chairperson':
            if not self.request.user.is_staff:
                raise PermissionDenied(
                    "Only a system administrator can create a Chairperson."
                )

        else:
            chairperson = Membership.objects.filter(
                user=self.request.user,
                chama=chama,
                role='Chairperson',
                status='Active'
            ).exists()

            if not chairperson:
                raise PermissionDenied(
                    "Only an active Chairperson can add users to this Chama."
                )

        serializer.save()


from rest_framework import status


class ContributionViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = ContributionSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user_memberships = Membership.objects.filter(
            user=self.request.user,
            status='Active'
        )

        staff_chama_ids = user_memberships.filter(
            role__in=['Chairperson', 'Treasurer']
        ).values_list('chama_id', flat=True)

        member_ids = user_memberships.values_list('id', flat=True)

        return Contribution.objects.filter(
            models.Q(membership__chama_id__in=staff_chama_ids) |
            models.Q(membership_id__in=member_ids)
        ).distinct()



class ContributionCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def _add_months(self, original_date, months):
        import calendar
        from datetime import date

        month_index = original_date.month - 1 + months
        year = original_date.year + month_index // 12
        month = month_index % 12 + 1

        day = min(
            original_date.day,
            calendar.monthrange(year, month)[1]
        )

        return date(year, month, day)

    def _calculate_due_date(self, chama):
        from datetime import timedelta
        import calendar

        today = timezone.localdate()
        due_day = chama.contribution_due_day
        frequency = chama.contribution_frequency

        if frequency == 'Weekly':
            return today + timedelta(days=7)

        if frequency == 'Monthly':
            target = today

            if due_day < today.day:
                target = self._add_months(today, 1)

        elif frequency == 'Quarterly':
            target = self._add_months(today, 3)

        else:
            target = self._add_months(today, 12)

        day = min(
            due_day,
            calendar.monthrange(target.year, target.month)[1]
        )

        return target.replace(day=day)

    def post(self, request):
        chama_id = request.data.get('chama')
        contribution_type = request.data.get(
            'contribution_type',
            'Monthly'
        )

        if not chama_id:
            return Response(
                {'detail': 'Chama is required.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        valid_types = [
            choice[0]
            for choice in Contribution.TYPE_CHOICES
        ]

        if contribution_type not in valid_types:
            return Response(
                {'detail': 'Invalid contribution type.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        chama = get_object_or_404(
            Chama,
            id=chama_id
        )

        authorized = Membership.objects.filter(
            user=request.user,
            chama=chama,
            role='Chairperson',
            status='Active'
        ).exists()

        if not authorized:
            raise PermissionDenied(
                'Only an active Chairperson can create group contributions.'
            )

        memberships = Membership.objects.filter(
            chama=chama,
            status='Active'
        )

        if not memberships.exists():
            return Response(
                {'detail': 'This Chama has no active members.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        amount = chama.default_contribution_amount
        frequency = chama.contribution_frequency
        due_date = self._calculate_due_date(chama)

        with transaction.atomic():

            existing_ids = set(
                Contribution.objects.filter(
                    membership__in=memberships,
                    contribution_type=contribution_type,
                    contribution_frequency=frequency,
                    due_date=due_date
                ).values_list(
                    'membership_id',
                    flat=True
                )
            )

            if existing_ids:
                return Response(
                    {
                        'detail': (
                            'A contribution of this type and frequency '
                            'has already been created for this due date. '
                            'Duplicate creation is not allowed.'
                        ),
                        'due_date': due_date,
                        'contribution_frequency': frequency
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            contributions = [
                Contribution(
                    membership=membership,
                    contribution_type=contribution_type,
                    contribution_frequency=frequency,
                    amount=amount,
                    due_date=due_date,
                    status='Pending',
                    recorded_by=request.user
                )
                for membership in memberships
            ]

            created = Contribution.objects.bulk_create(
                contributions
            )

        return Response(
            {
                'message': 'Group contribution created successfully.',
                'chama': chama.name,
                'contribution_type': contribution_type,
                'contribution_frequency': frequency,
                'amount_per_member': str(amount),
                'due_date': due_date,
                'members_assigned': len(created),
                'total_expected': str(amount * len(created)),
                'contributions': ContributionSerializer(
                    created,
                    many=True
                ).data
            },
            status=status.HTTP_201_CREATED
        )



class MemberContributionPaymentView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        contribution = get_object_or_404(
            Contribution.objects.select_related('membership'),
            pk=pk
        )

        # A member can only submit payment details for their own record.
        if contribution.membership.user_id != request.user.id:
            raise PermissionDenied(
                "You can only submit payment details for your own contributions."
            )

        if contribution.membership.status != 'Active':
            raise PermissionDenied(
                "Your membership is not active."
            )

        if contribution.status not in ['Pending', 'Overdue']:
            return Response(
                {"detail": "This contribution cannot receive a payment submission."},
                status=status.HTTP_400_BAD_REQUEST
            )

        payment_method = request.data.get('payment_method')
        transaction_reference = request.data.get(
            'transaction_reference', ''
        ).strip()

        allowed_methods = ['M-Pesa', 'Cash', 'Bank', 'Other']

        if payment_method not in allowed_methods:
            return Response(
                {"detail": "Please select a valid payment method."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if payment_method in ['M-Pesa', 'Bank'] and not transaction_reference:
            return Response(
                {"detail": "A transaction reference is required for this payment method."},
                status=status.HTTP_400_BAD_REQUEST
            )

        contribution.payment_method = payment_method
        contribution.transaction_reference = transaction_reference
        contribution.save(
            update_fields=['payment_method', 'transaction_reference', 'updated_at']
        )

        return Response(
            {
                "message": "Payment details submitted successfully. Awaiting verification.",
                "contribution_id": contribution.id,
                "status": contribution.status,
                "payment_method": contribution.payment_method,
                "transaction_reference": contribution.transaction_reference,
            },
            status=status.HTTP_200_OK
        )


class CurrentUserView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        memberships = Membership.objects.filter(
            user=request.user,
            status='Active'
        ).select_related('chama')

        return Response({
            "username": request.user.username,
            "is_superuser": request.user.is_superuser,
            "memberships": [
                {
                    "membership_id": membership.id,
                    "chama_id": membership.chama.id,
                    "chama_name": membership.chama.name,
                    "role": membership.role,
                }
                for membership in memberships
            ]
        })


class LoanViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = LoanSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        memberships = Membership.objects.filter(
            user=self.request.user,
            status='Active'
        )

        staff_chama_ids = memberships.filter(
            role__in=['Chairperson', 'Treasurer']
        ).values_list('chama_id', flat=True)

        member_ids = memberships.values_list('id', flat=True)

        return Loan.objects.filter(
            models.Q(membership__chama_id__in=staff_chama_ids) |
            models.Q(membership_id__in=member_ids)
        ).distinct()


class LoanCreateView(generics.CreateAPIView):
    serializer_class = LoanSerializer
    permission_classes = [IsAuthenticated]

    def perform_create(self, serializer):
        membership = serializer.validated_data['membership']

        authorized = Membership.objects.filter(
            id=membership.id,
            user=self.request.user,
            role='Member',
            status='Active'
        ).exists()

        if not authorized:
            raise PermissionDenied(
                "Only an active Member can request a loan for their own account."
            )

        serializer.save(status='Pending')


class LoanReviewView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        loan = get_object_or_404(Loan, pk=pk)

        authorized = Membership.objects.filter(
            user=request.user,
            chama=loan.membership.chama,
            role='Chairperson',
            status='Active'
        ).exists()

        if not authorized:
            raise PermissionDenied(
                "Only an active Chairperson can review loan requests."
            )

        if loan.status != 'Pending':
            return Response(
                {"detail": "This loan has already been reviewed."},
                status=status.HTTP_400_BAD_REQUEST
            )

        decision = request.data.get('decision')
        reason = request.data.get('approval_reason', '')

        if decision not in ['Approved', 'Rejected']:
            return Response(
                {"detail": "Decision must be Approved or Rejected."},
                status=status.HTTP_400_BAD_REQUEST
            )

        loan.status = decision
        loan.approval_reason = reason
        loan.reviewed_by = request.user

        if decision == 'Approved':
            loan.approved_at = timezone.now()

        loan.save()

        return Response(LoanSerializer(loan).data)


class AccountViewSet(viewsets.ModelViewSet):
    serializer_class = AccountSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        # Get the Chamas where the user is an active
        # Chairperson or Treasurer.
        memberships = Membership.objects.filter(
            user=self.request.user,
            status='Active',
            role__in=['Chairperson', 'Treasurer']
        )

        chama_ids = memberships.values_list(
            'chama_id',
            flat=True
        )

        return Account.objects.filter(
            chama_id__in=chama_ids
        ).select_related('chama')

    def perform_create(self, serializer):
        chama = serializer.validated_data['chama']

        # Confirm the user is an authorized financial manager
        # in the selected Chama.
        authorized = Membership.objects.filter(
            user=self.request.user,
            chama=chama,
            status='Active',
            role__in=['Chairperson', 'Treasurer']
        ).exists()

        if not authorized:
            raise PermissionDenied(
                "You are not authorized to create accounts for this Chama."
            )

        # Initialize the current balance using the opening balance.
        opening_balance = serializer.validated_data.get(
            'opening_balance',
            0
        )

        serializer.save(
            current_balance=opening_balance
        )

    def destroy(self, request, *args, **kwargs):
        return Response(
            {
                "detail": "Accounts cannot be deleted. You can deactivate them instead."
            },
            status=status.HTTP_405_METHOD_NOT_ALLOWED
        )


class MemberContributionSubmitView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        contribution_id = request.data.get('contribution_id')
        payment_method = request.data.get('payment_method')
        notes = str(request.data.get('notes') or '').strip()

        phone_number = str(
            request.data.get('phone_number') or ''
        ).strip().replace(' ', '').replace('+', '')

        if payment_method not in ['Manual', 'M-Pesa']:
            return Response(
                {'detail': 'Choose Manual or M-Pesa payment.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        contribution = get_object_or_404(
            Contribution,
            id=contribution_id,
            membership__user=request.user,
            membership__status='Active'
        )

        if contribution.status not in ['Pending', 'Overdue']:
            return Response(
                {'detail': 'This contribution cannot be submitted for payment.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if payment_method == 'Manual':
            contribution.payment_method = 'Cash'

            if notes:
                existing_notes = contribution.notes.strip()
                contribution.notes = (
                    f"{existing_notes}\nMember payment submission: {notes}"
                    if existing_notes else
                    f"Member payment submission: {notes}"
                )

            contribution.status = 'Submitted'
            contribution.save()

            return Response({
                'message': 'Payment submitted successfully. Awaiting Chairperson approval.',
                'contribution_id': contribution.id,
                'status': contribution.status
            })

        # M-Pesa STK Push validation
        if not phone_number.isdigit():
            return Response(
                {'detail': 'Enter a valid M-Pesa phone number.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if phone_number.startswith('0') and len(phone_number) == 10:
            phone_number = '254' + phone_number[1:]

        if phone_number.startswith('7') and len(phone_number) == 9:
            phone_number = '254' + phone_number

        if len(phone_number) != 12 or not phone_number.startswith('254'):
            return Response(
                {'detail': 'Use a valid Kenyan phone number, e.g. 254712345678.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not settings.MPESA_CALLBACK_URL:
            return Response(
                {'detail': 'M-Pesa callback URL has not been configured.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if contribution.amount != contribution.amount.to_integral_value():
            return Response(
                {'detail': 'M-Pesa payments must be whole Kenya Shillings.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            mpesa_response = initiate_stk_push(
                phone_number=phone_number,
                amount=contribution.amount,
                account_reference=f"CHAMAA{contribution.id}",
                description="ChamaaHub contribution"
            )

            checkout_request_id = mpesa_response.get('CheckoutRequestID')
            merchant_request_id = mpesa_response.get('MerchantRequestID')

            if not checkout_request_id:
                return Response(
                    {
                        'detail': mpesa_response.get(
                            'errorMessage',
                            'Safaricom did not return a Checkout Request ID.'
                        )
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            contribution.payment_method = 'M-Pesa'
            contribution.payment_phone_number = phone_number
            contribution.checkout_request_id = checkout_request_id
            contribution.merchant_request_id = merchant_request_id or ''
            contribution.mpesa_result_description = (
                mpesa_response.get('CustomerMessage', 'STK Push initiated.')
            )

            if notes:
                existing_notes = contribution.notes.strip()
                contribution.notes = (
                    f"{existing_notes}\nMember payment note: {notes}"
                    if existing_notes else
                    f"Member payment note: {notes}"
                )

            contribution.save()

            return Response({
                'message': mpesa_response.get(
                    'CustomerMessage',
                    'STK Push sent. Check your phone.'
                ),
                'contribution_id': contribution.id,
                'status': contribution.status,
                'checkout_request_id': checkout_request_id
            })

        except Exception as error:
            print("MPESA STK PUSH ERROR:", str(error))

            return Response(
                {'detail': 'Unable to initiate M-Pesa payment. Please try again.'},
                status=status.HTTP_502_BAD_GATEWAY
            )


class MpesaCallbackView(APIView):
    authentication_classes = []
    permission_classes = []

    def post(self, request):
        callback = (
            request.data.get('Body', {})
            .get('stkCallback', {})
        )

        checkout_request_id = callback.get('CheckoutRequestID')
        result_code = callback.get('ResultCode')
        result_description = callback.get(
            'ResultDesc',
            'M-Pesa payment result received.'
        )

        print(
            "MPESA CALLBACK RESULT:",
            {
                "checkout_request_id": checkout_request_id,
                "result_code": result_code,
                "result_description": result_description,
            }
        )

        if not checkout_request_id:
            print("MPESA CALLBACK ERROR: Missing CheckoutRequestID")
            return Response({
                'ResultCode': 0,
                'ResultDesc': 'Callback received.'
            })

        with transaction.atomic():
            contribution = Contribution.objects.select_for_update().filter(
                checkout_request_id=checkout_request_id
            ).first()

            print(
                "MPESA CALLBACK CONTRIBUTION LOOKUP:",
                {
                    "found": contribution is not None,
                    "contribution_id": contribution.id if contribution else None,
                    "status": contribution.status if contribution else None,
                }
            )

            if not contribution:
                print(
                    "MPESA CALLBACK ERROR: No contribution matches CheckoutRequestID",
                    checkout_request_id
                )
                return Response({
                    'ResultCode': 0,
                    'ResultDesc': 'Callback received.'
                })

            if contribution.status == 'Paid':
                print(
                    "MPESA CALLBACK: Already paid",
                    contribution.id
                )
                return Response({
                    'ResultCode': 0,
                    'ResultDesc': 'Payment already processed.'
                })

            if result_code != 0:
                contribution.mpesa_result_description = str(
                    result_description
                )

                contribution.save(update_fields=[
                    'mpesa_result_description',
                    'updated_at'
                ])

                print(
                    "MPESA CALLBACK: Unsuccessful payment",
                    {
                        "contribution_id": contribution.id,
                        "result_code": result_code,
                    }
                )

                return Response({
                    'ResultCode': 0,
                    'ResultDesc': 'Callback processed.'
                })

            metadata = (
                callback.get('CallbackMetadata', {})
                .get('Item', [])
            )

            payment_details = {
                item.get('Name'): item.get('Value')
                for item in metadata
                if isinstance(item, dict) and item.get('Name')
            }

            receipt_number = payment_details.get('MpesaReceiptNumber')
            amount = payment_details.get('Amount')
            phone_number = payment_details.get('PhoneNumber')

            if not receipt_number or amount is None or phone_number is None:
                contribution.mpesa_result_description = (
                    'Payment verification failed: incomplete callback metadata.'
                )

                contribution.save(update_fields=[
                    'mpesa_result_description',
                    'updated_at'
                ])

                print(
                    "MPESA CALLBACK ERROR: Incomplete payment metadata",
                    contribution.id
                )

                return Response({
                    'ResultCode': 0,
                    'ResultDesc': 'Callback received.'
                })

            try:
                received_amount = Decimal(str(amount))
            except (InvalidOperation, TypeError, ValueError):
                received_amount = None

            expected_phone = ''.join(
                filter(str.isdigit, contribution.payment_phone_number or '')
            )

            received_phone = ''.join(
                filter(str.isdigit, str(phone_number))
            )

            # Sandbox STK push charges KES 1, production the full amount
            expected_amount = (
                Decimal("1")
                if settings.MPESA_ENVIRONMENT == "sandbox"
                else contribution.amount
            )

            amount_match = received_amount == expected_amount
            phone_match = received_phone == expected_phone

            print(
                "MPESA CALLBACK VERIFICATION:",
                {
                    "contribution_id": contribution.id,
                    "result_code": result_code,
                    "amount_match": amount_match,
                    "phone_match": phone_match,
                    "contribution_amount": str(contribution.amount),
                    "received_amount": str(received_amount),
                    "contribution_status": contribution.status,
                }
            )

            if not amount_match or not phone_match:
                contribution.mpesa_result_description = (
                    'Payment verification failed: amount or phone mismatch.'
                )

                contribution.save(update_fields=[
                    'mpesa_result_description',
                    'updated_at'
                ])

                print(
                    "MPESA CALLBACK ERROR: Amount or phone mismatch",
                    contribution.id
                )

                return Response({
                    'ResultCode': 0,
                    'ResultDesc': 'Callback received.'
                })

            if contribution.status not in ['Pending', 'Overdue']:
                print(
                    "MPESA CALLBACK ERROR: Contribution not awaiting payment",
                    {
                        "contribution_id": contribution.id,
                        "status": contribution.status,
                    }
                )

                return Response({
                    'ResultCode': 0,
                    'ResultDesc': 'Contribution is not awaiting payment.'
                })

            contribution.status = 'Paid'
            contribution.payment_date = timezone.now()
            contribution.mpesa_receipt_number = str(receipt_number)
            contribution.transaction_reference = str(receipt_number)
            contribution.mpesa_result_description = str(
                result_description
            )

            contribution.save(update_fields=[
                'status',
                'payment_date',
                'mpesa_receipt_number',
                'transaction_reference',
                'mpesa_result_description',
                'updated_at'
            ])

            contribution.refresh_from_db()

            print(
                "MPESA CALLBACK DATABASE UPDATE:",
                {
                    "contribution_id": contribution.id,
                    "status": contribution.status,
                    "receipt": contribution.mpesa_receipt_number,
                }
            )

        return Response({
            'ResultCode': 0,
            'ResultDesc': 'Payment confirmed successfully.'
        })



class CashContributionReviewView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        decision = request.data.get('decision')

        if decision not in ['Approved', 'Rejected']:
            return Response(
                {
                    'detail': 'Decision must be Approved or Rejected.'
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        with transaction.atomic():
            contribution = get_object_or_404(
                Contribution.objects.select_for_update().select_related(
                    'membership',
                    'membership__chama'
                ),
                pk=pk
            )

            # Active Chairpersons and Treasurers can review cash contributions.
            # They can also approve their own contributions.
            authorized = Membership.objects.filter(
                user=request.user,
                chama=contribution.membership.chama,
                role__in=['Chairperson', 'Treasurer'],
                status='Active'
            ).exists()

            if not authorized:
                raise PermissionDenied(
                    "Only an active Chairperson or Treasurer can review cash contributions."
                )

            # This endpoint is strictly for cash payments.
            if contribution.payment_method != 'Cash':
                return Response(
                    {
                        'detail': 'Only cash contributions can be reviewed here.'
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            if contribution.status != 'Submitted':
                return Response(
                    {
                        'detail': 'This cash contribution has already been reviewed or is not awaiting approval.'
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            if decision == 'Approved':
                contribution.status = 'Paid'
                contribution.payment_date = timezone.now()

                message = 'Cash contribution approved successfully.'

            else:
                contribution.status = 'Rejected'
                contribution.payment_date = None

                message = 'Cash contribution rejected.'

            contribution.notes = (
                f"{contribution.notes}\n"
                f"Cash payment {decision.lower()} by "
                f"{request.user.username} on "
                f"{timezone.localtime().strftime('%d/%m/%Y %H:%M')}."
            ).strip()

            contribution.save(
                update_fields=[
                    'status',
                    'payment_date',
                    'notes',
                    'updated_at'
                ]
            )

        return Response({
            'message': message,
            'contribution_id': contribution.id,
            'status': contribution.status,
            'payment_date': contribution.payment_date
        })


class AdminUserListView(generics.ListAPIView):
    serializer_class = AdminUserListSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        if not self.request.user.is_superuser:
            raise PermissionDenied(
                "Only a System Administrator can view all users."
            )

        return User.objects.all().order_by('-date_joined')
