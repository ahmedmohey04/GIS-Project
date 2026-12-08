import uuid
import django.core.validators
import django.db.models.deletion
from django.db import migrations, models


def populate_tokens(apps, schema_editor):
    Order = apps.get_model('inventory', 'Order')
    for order in Order.objects.using(schema_editor.connection.alias).all().iterator():
        order.tracking_token = uuid.uuid4()
        order.save(update_fields=['tracking_token'], using=schema_editor.connection.alias)


class Migration(migrations.Migration):
    dependencies = [('inventory', '0002_order_orderitem')]
    operations = [
        migrations.AddField(model_name='order', name='tracking_token', field=models.UUIDField(null=True, editable=False)),
        migrations.RunPython(populate_tokens, migrations.RunPython.noop),
        migrations.AlterField(model_name='order', name='tracking_token', field=models.UUIDField(default=uuid.uuid4, editable=False, unique=True)),
        migrations.AddField(model_name='order', name='delivery_address', field=models.CharField(blank=True, max_length=300)),
        migrations.AddField(model_name='order', name='delivery_latitude', field=models.FloatField(blank=True, null=True, validators=[django.core.validators.MinValueValidator(-90), django.core.validators.MaxValueValidator(90)])),
        migrations.AddField(model_name='order', name='delivery_longitude', field=models.FloatField(blank=True, null=True, validators=[django.core.validators.MinValueValidator(-180), django.core.validators.MaxValueValidator(180)])),
        migrations.CreateModel(name='TrackingEvent', fields=[
            ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
            ('stage', models.CharField(choices=[('preparing', 'Preparing'), ('in_transit', 'In transit'), ('delivered', 'Delivered')], default='preparing', max_length=20)),
            ('latitude', models.FloatField(validators=[django.core.validators.MinValueValidator(-90), django.core.validators.MaxValueValidator(90)])),
            ('longitude', models.FloatField(validators=[django.core.validators.MinValueValidator(-180), django.core.validators.MaxValueValidator(180)])),
            ('message', models.CharField(blank=True, help_text='Visible to the customer', max_length=300)),
            ('recorded_at', models.DateTimeField(auto_now_add=True)),
            ('order', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='tracking_events', to='inventory.order')),
        ], options={'ordering': ['recorded_at', 'pk']}),
    ]
