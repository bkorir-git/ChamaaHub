from django.contrib.auth.models import User
from django.db import models


class Chama(models.Model):
    name = models.CharField(max_length=150)
    description = models.TextField(blank=True, null=True)
    registration_number = models.CharField(max_length=100, blank=True, null=True, unique=True)
    date_created = models.DateTimeField(auto_now_add=True)
    is_active = models.BooleanField(default=True)
    location = models.CharField(max_length=150, blank=True)
    contact_email = models.EmailField(blank=True, unique=True)
    contact_phone = models.CharField(max_length=20, blank=True, unique=True)
    updated_at = models.DateTimeField(auto_now=True)
    CONTRIBUTION_FREQUENCY_CHOICES = [
        ('Weekly', 'Weekly'),
        ('Monthly', 'Monthly'),
        ('Quarterly', 'Quarterly'),
        ('Annually', 'Annually'),
    ]

    default_contribution_amount = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=2000
    )

    contribution_frequency = models.CharField(
        max_length=20,
        choices=CONTRIBUTION_FREQUENCY_CHOICES,
        default='Monthly'
    )

    contribution_due_day = models.PositiveSmallIntegerField(
        default=15
    )

    def __str__(self):
        return self.name


class Membership(models.Model):
    ROLE_CHOICES = [
        ('Chairperson', 'Chairperson'),
        ('Treasurer', 'Treasurer'),
        ('Secretary', 'Secretary'),
        ('Member', 'Member'),
    ]

    STATUS_CHOICES = [
        ('Active', 'Active'),
        ('Inactive', 'Inactive'),
    ]

    chama = models.ForeignKey(
        Chama,
        on_delete=models.CASCADE,
        related_name='memberships'
    )

    user = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='memberships'
    )

    full_name = models.CharField(max_length=150)
    phone_number = models.CharField(max_length=20)
    email = models.EmailField(blank=True, null=True)

    role = models.CharField(
        max_length=20,
        choices=ROLE_CHOICES,
        default='Member'
    )

    status = models.CharField(
        max_length=10,
        choices=STATUS_CHOICES,
        default='Active'
    )

    date_joined = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.full_name} - {self.chama.name}"


class Contribution(models.Model):
    TYPE_CHOICES = [
        ('Monthly', 'Monthly Contribution'),
        ('Registration', 'Registration Fee'),
        ('Special', 'Special Contribution'),
        ('Other', 'Other'),
    ]

    STATUS_CHOICES = [
        ('Pending', 'Pending Payment'),
        ('Submitted', 'Awaiting Approval'),
        ('Paid', 'Paid'),
        ('Overdue', 'Overdue'),
        ('Rejected', 'Rejected'),
        ('Waived', 'Waived'),
    ]

    PAYMENT_METHOD_CHOICES = [
        ('M-Pesa', 'M-Pesa'),
        ('Cash', 'Cash'),
        ('Bank', 'Bank Transfer'),
        ('Other', 'Other'),
    ]

    membership = models.ForeignKey(
        Membership,
        on_delete=models.PROTECT,
        related_name='contributions'
    )

    contribution_type = models.CharField(
        max_length=20,
        choices=TYPE_CHOICES,
        default='Monthly'
    )
    FREQUENCY_CHOICES = [
        ('Weekly', 'Weekly'),
        ('Monthly', 'Monthly'),
        ('Quarterly', 'Quarterly'),
        ('Annually', 'Annually'),
    ]

    contribution_frequency = models.CharField(
        max_length=20,
        choices=FREQUENCY_CHOICES,
        default='Monthly'
    )

    amount = models.DecimalField(
        max_digits=12,
        decimal_places=2
    )

    due_date = models.DateField(null=True, blank=True)

    payment_date = models.DateTimeField(null=True, blank=True)

    status = models.CharField(
        max_length=15,
        choices=STATUS_CHOICES,
        default='Pending'
    )

    payment_method = models.CharField(
        max_length=20,
        choices=PAYMENT_METHOD_CHOICES,
        blank=True
    )

    transaction_reference = models.CharField(
        max_length=100,
        blank=True
    )

    checkout_request_id = models.CharField(
        max_length=100,
        blank=True,
        null=True,
        unique=True
    )
    merchant_request_id = models.CharField(
        max_length=100,
        blank=True,
        null=True
    )
    payment_phone_number = models.CharField(
        max_length=15,
        blank=True
    )
    mpesa_receipt_number = models.CharField(
        max_length=30,
        blank=True
    )
    mpesa_result_description = models.TextField(
        blank=True
    )

    notes = models.TextField(blank=True)

    recorded_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='recorded_contributions'
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.membership.full_name} - {self.amount} - {self.status}"


class Loan(models.Model):
    STATUS_CHOICES = [
        ('Pending', 'Pending'),
        ('Approved', 'Approved'),
        ('Rejected', 'Rejected'),
        ('Active', 'Active'),
        ('Completed', 'Completed'),
    ]

    membership = models.ForeignKey(
        Membership,
        on_delete=models.PROTECT,
        related_name='loans'
    )

    amount = models.DecimalField(
        max_digits=12,
        decimal_places=2
    )

    interest_rate = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        default=0
    )

    repayment_period = models.PositiveIntegerField(
        help_text="Repayment period in months"
    )

    purpose = models.TextField()

    status = models.CharField(
        max_length=10,
        choices=STATUS_CHOICES,
        default='Pending'
    )

    approval_reason = models.TextField(blank=True)

    requested_at = models.DateTimeField(auto_now_add=True)

    approved_at = models.DateTimeField(null=True, blank=True)

    due_date = models.DateField(null=True, blank=True)

    reviewed_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='reviewed_loans'
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.membership.full_name} - KES {self.amount} - {self.status}"


class Account(models.Model):
    ACCOUNT_TYPE_CHOICES = [
        ('Cash', 'Cash'),
        ('Bank', 'Bank'),
        ('M-Pesa', 'M-Pesa'),
    ]

    STATUS_CHOICES = [
        ('Active', 'Active'),
        ('Inactive', 'Inactive'),
    ]

    chama = models.ForeignKey(
        Chama,
        on_delete=models.PROTECT,
        related_name='accounts'
    )

    account_name = models.CharField(max_length=150)

    account_type = models.CharField(
        max_length=20,
        choices=ACCOUNT_TYPE_CHOICES
    )

    account_number = models.CharField(
        max_length=100,
        blank=True
    )

    opening_balance = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=0
    )

    current_balance = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=0
    )

    status = models.CharField(
        max_length=10,
        choices=STATUS_CHOICES,
        default='Active'
    )

    description = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.account_name} - {self.chama.name}"

class RotationCycle(models.Model):
    STATUS_CHOICES = [
        ('Scheduled', 'Scheduled'),
        ('Collecting', 'Collecting'),
        ('Ready for Payout', 'Ready for Payout'),
        ('Paid Out', 'Paid Out'),
        ('Cancelled', 'Cancelled'),
    ]

    chama = models.ForeignKey(
        Chama,
        on_delete=models.CASCADE,
        related_name='rotation_cycles'
    )

    recipient = models.ForeignKey(
        Membership,
        on_delete=models.PROTECT,
        related_name='rotation_cycles'
    )

    month = models.PositiveSmallIntegerField()
    year = models.PositiveSmallIntegerField()

    contribution_amount = models.DecimalField(
        max_digits=12,
        decimal_places=2
    )

    expected_total = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=0
    )

    actual_total = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=0
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='Scheduled'
    )

    payout_date = models.DateTimeField(
        null=True,
        blank=True
    )

    payout_reference = models.CharField(
        max_length=100,
        blank=True
    )

    notes = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['year', 'month']
        constraints = [
            models.UniqueConstraint(
                fields=['chama', 'month', 'year'],
                name='unique_chama_rotation_month'
            )
        ]

    def __str__(self):
        return (
            f"{self.chama.name} - "
            f"{self.month}/{self.year} - "
            f"{self.recipient.full_name}"
        )
