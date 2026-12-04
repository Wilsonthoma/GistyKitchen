from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("events", "0011_blogpost"),
    ]

    operations = [
        migrations.AlterField(
            model_name="serviceoffering",
            name="summary",
            field=models.TextField(blank=True, default=""),
        ),
    ]
