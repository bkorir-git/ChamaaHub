
from django.contrib import admin
from .models import Chama, Membership, Contribution, Loan, Account

admin.site.register(Chama)
admin.site.register(Membership)
admin.site.register(Contribution)
admin.site.register(Loan)
admin.site.register(Account)