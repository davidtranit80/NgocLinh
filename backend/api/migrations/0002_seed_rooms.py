from django.db import migrations

DOUBLE_AMENITIES = 'Queen bed, pillows, LED lighting, freezer, shower (hot/cold water)'
SINGLE_AMENITIES = 'Single bed, pillow, LED lighting, freezer, shower (hot/cold water)'


def seed_rooms(apps, schema_editor):
    Room = apps.get_model('api', 'Room')
    for i in range(1, 11):
        Room.objects.create(
            room_number=f'D{i:02d}',
            room_type='double',
            price_per_night=600000,
            price_per_hour=100000,
            extra_bed_price=50000,
            amenities=DOUBLE_AMENITIES,
            description='Boutique double room with queen bed, ideal for couples or business travelers.',
            photo_url='/singleBedroom.jpeg',
        )
    for i in range(1, 6):
        Room.objects.create(
            room_number=f'S{i:02d}',
            room_type='single',
            price_per_night=500000,
            price_per_hour=80000,
            extra_bed_price=None,
            amenities=SINGLE_AMENITIES,
            description='Compact single room, ideal for solo travelers.',
            photo_url='/single-bedroom.jpeg',
        )


def unseed_rooms(apps, schema_editor):
    Room = apps.get_model('api', 'Room')
    Room.objects.filter(room_number__regex=r'^(D|S)\d{2}$').delete()


class Migration(migrations.Migration):

    dependencies = [
        ('api', '0001_initial'),
    ]

    operations = [
        migrations.RunPython(seed_rooms, unseed_rooms),
    ]
