from django.contrib.auth.models import User
from rest_framework import serializers, generics
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import IsAuthenticated

from .models import Membership, Chama, Contribution, Loan, Account


class MembershipSerializer(serializers.ModelSerializer):
    username = serializers.CharField(
        source='user.username',
        read_only=True,
        allow_null=True
    )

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
    password = serializers.CharField(
        write_only=True,
        min_length=8,
        trim_whitespace=False
    )
    phone_number = serializers.CharField(max_length=20)
    email = serializers.EmailField(required=False, allow_blank=True)

    chama = serializers.PrimaryKeyRelatedField(
        queryset=Chama.objects.filter(is_active=True)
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
        from django.db import transaction

        with transaction.atomic():
            password = validated_data.pop('password')
            chama = validated_data.pop('chama')
            username = validated_data.pop('username')

            full_name = validated_data.get('full_name', '')
            first_name, _, last_name = full_name.partition(' ')

            user = User.objects.create_user(
                username=username,
                password=password,
                email=validated_data.get('email', ''),
                first_name=first_name,
                last_name=last_name,
            )

            membership = Membership.objects.create(
                chama=chama,
                user=user,
                **validated_data
            )

            return membership



class AdminChamaCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Chama
        fields = [
            'id',
            'name',
            'description',
            'registration_number',
            'location',
            'contact_email',
            'contact_phone',
            'is_active',
        ]



class AdminChairpersonCreateSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=150)
    username = serializers.CharField(max_length=150)
    password = serializers.CharField(
        write_only=True,
        min_length=8,
        trim_whitespace=False
    )
    phone_number = serializers.CharField(max_length=20)
    email = serializers.EmailField()
    chama = serializers.PrimaryKeyRelatedField(
        queryset=Chama.objects.filter(is_active=True)
    )

    def validate_username(self, value):
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError("Username already exists.")
        return value

    def create(self, validated_data):
        from django.db import transaction

        with transaction.atomic():
            password = validated_data.pop('password')
            chama = validated_data.pop('chama')
            username = validated_data.pop('username')
            full_name = validated_data.pop('full_name')

            first_name, _, last_name = full_name.partition(' ')

            user = User.objects.create_user(
                username=username,
                password=password,
                email=validated_data.get('email', ''),
                first_name=first_name,
                last_name=last_name,
            )

            membership = Membership.objects.create(
                chama=chama,
                user=user,
                full_name=full_name,
                phone_number=validated_data.get('phone_number'),
                email=validated_data.get('email'),
                role='Chairperson',
                status='Active',
            )

            return membership


class AdminChairpersonListSerializer(serializers.ModelSerializer):
    username = serializers.CharField(
        source='user.username',
        read_only=True
    )
    chama_name = serializers.CharField(
        source='chama.name',
        read_only=True
    )

    class Meta:
        model = Membership
        fields = [
            'id',
            'full_name',
            'username',
            'email',
            'phone_number',
            'chama',
            'chama_name',
            'status',
        ]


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
            'contribution_frequency',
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


class AdminUserListSerializer(serializers.ModelSerializer):
    memberships = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id',
            'username',
            'first_name',
            'last_name',
            'email',
            'is_active',
            'is_staff',
            'is_superuser',
            'date_joined',
            'memberships',
        ]

    def get_memberships(self, obj):
        return list(
            obj.membership_set.select_related('chama').values(
                'id',
                'role',
                'status',
                'chama__name',
            )
        )

class AdminUserListView(generics.ListAPIView):
    serializer_class = AdminUserListSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        if not self.request.user.is_superuser:
            raise PermissionDenied(
                "Only a System Administrator can view all users."
            )

        return User.objects.all().order_by('-date_joined')
