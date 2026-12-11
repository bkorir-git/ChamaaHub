from django.contrib.auth.models import User
from rest_framework import serializers
from .models import Membership, Chama, Contribution, Loan, Account


class MembershipSerializer(serializers.ModelSerializer):
    class Meta:
        model = Membership
        fields = '__all__'


class ChamaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Chama
        fields = '__all__'



class MemberAccountSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=150)
    username = serializers.CharField(max_length=150, write_only=True)
    password = serializers.CharField(write_only=True, min_length=8)
    phone_number = serializers.CharField(max_length=20)
    email = serializers.EmailField(required=False, allow_blank=True)

    chama = serializers.PrimaryKeyRelatedField(
        queryset=Chama.objects.all()
    )

    role = serializers.ChoiceField(
        choices=Membership.ROLE_CHOICES,
        default='Member'
    )

    def validate_username(self, value):
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError(
                "Username already exists."
            )
        return value

    def create(self, validated_data):
        password = validated_data.pop('password')
        chama = validated_data.pop('chama')

        username = validated_data.pop('username')

        user = User.objects.create_user(
            username=username,
            password=password,
            email=validated_data.get('email', '')
        )

        membership = Membership.objects.create(
            chama=chama,
            user=user,
            **validated_data
        )

        return membership


class ContributionSerializer(serializers.ModelSerializer):
    member_name = serializers.CharField(
        source='membership.full_name',
        read_only=True
    )

    class Meta:
        model = Contribution
        fields = [
            'id',
            'membership',
            'member_name',
            'contribution_type',
            'amount',
            'due_date',
            'payment_date',
            'status',
            'payment_method',
            'transaction_reference',
            'notes',
            'created_at',
        ]
        read_only_fields = [
            'id',
            'status',
            'payment_date',
            'payment_method',
            'transaction_reference',
            'recorded_by',
            'created_at',
        ]

class LoanSerializer(serializers.ModelSerializer):
    member_name = serializers.CharField(
        source='membership.full_name',
        read_only=True
    )

    chama_name = serializers.CharField(
        source='membership.chama.name',
        read_only=True
    )

    class Meta:
        model = Loan
        fields = [
            'id',
            'membership',
            'member_name',
            'chama_name',
            'amount',
            'interest_rate',
            'repayment_period',
            'purpose',
            'status',
            'approval_reason',
            'requested_at',
            'approved_at',
            'due_date',
        ]

        read_only_fields = [
            'id',
            'status',
            'approval_reason',
            'requested_at',
            'approved_at',
            'due_date',
        ]
class AccountSerializer(serializers.ModelSerializer):

    chama_name = serializers.CharField(
        source='chama.name',
        read_only=True
    )

    class Meta:
        model = Account

        fields = [
            'id',
            'chama',
            'chama_name',
            'account_name',
            'account_type',
            'account_number',
            'opening_balance',
            'current_balance',
            'status',
            'description',
            'created_at',
            'updated_at',
        ]

        read_only_fields = [
            'id',
            'current_balance',
            'created_at',
            'updated_at',
        ]