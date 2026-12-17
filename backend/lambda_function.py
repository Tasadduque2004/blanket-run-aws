import json
import uuid
import time
import random
import re
from decimal import Decimal
import boto3
from botocore.config import Config
from boto3.dynamodb.conditions import Attr

dynamodb = boto3.resource('dynamodb', region_name='ap-south-1')
pickups_table = dynamodb.Table('BlanketPickups')
shelters_table = dynamodb.Table('ShelterNeeds')

S3_BUCKET = 'blanket-run-media-971950499429'
s3_client = boto3.client(
    's3',
    region_name='ap-south-1',
    config=Config(signature_version='s3v4', s3={'addressing_style': 'virtual'})
)

class DecimalEncoder(json.JSONEncoder):
    def default(self, obj):
        if isinstance(obj, Decimal):
            return int(obj) if obj % 1 == 0 else float(obj)
        return super().default(obj)

def respond(status, data):
    return {
        'statusCode': status,
        'headers': {'Content-Type': 'application/json'},
        'body': json.dumps(data, cls=DecimalEncoder)
    }

def sanitize_pickup(item, viewer_email):
    donor_email = item.get('donorEmail', '')
    claimer_email = item.get('claimedByEmail', '')
    is_owner = bool(viewer_email and donor_email == viewer_email)
    is_claimer = bool(viewer_email and claimer_email == viewer_email)
    status = item.get('status', 'AVAILABLE')

    # Full address, phone & PIN are hidden from public and ONLY revealed to owner or assigned volunteer!
    show_private = is_owner or (is_claimer and status in ('CLAIMED', 'DELIVERED'))

    return {
        'pickupId': item.get('pickupId'),
        'area': item.get('area'),
        'fullAddress': item.get('fullAddress', '') if show_private else '',
        'donorPhone': item.get('donorPhone', '') if show_private else '',
        'donorEmail': donor_email if show_private else '',
        'itemsSummary': item.get('itemsSummary'),
        'blanketCount': item.get('blanketCount', 1),
        'status': status,
        'donorName': item.get('donorName', 'Donor'),
        'claimedBy': item.get('claimedBy', '') if show_private else '',
        'claimedByEmail': claimer_email if show_private else '',
        'targetShelter': item.get('targetShelter', ''),
        'photoUrl': item.get('photoUrl', ''),
        'createdAt': item.get('createdAt', 0),
        'handoffPin': item.get('handoffPin', '') if show_private else '',
        'isOwner': is_owner,
        'isClaimer': is_claimer
    }

def lambda_handler(event, context):
    method = event.get('requestContext', {}).get('http', {}).get('method', 'GET')

    if method == 'GET':
        qs = event.get('queryStringParameters') or {}
        viewer_email = qs.get('email', '').strip().lower()
        raw_pickups = pickups_table.scan().get('Items', [])
        shelters = shelters_table.scan().get('Items', [])

        raw_pickups.sort(key=lambda x: int(x.get('createdAt', 0)), reverse=True)
        shelters.sort(key=lambda x: int(x.get('createdAt', 0)), reverse=True)

        filtered = []
        for p in raw_pickups:
            s = sanitize_pickup(p, viewer_email)
            if s['status'] == 'AVAILABLE' or s['isOwner'] or s['isClaimer']:
                filtered.append(s)

        return respond(200, {'pickups': filtered, 'shelters': shelters})

    if method == 'POST':
        body = json.loads(event.get('body') or '{}')
        action = body.get('action')
        actor_email = (body.get('userEmail') or '').strip().lower()

        if action == 'get_upload_url':
            raw_name = body.get('fileName', 'photo.jpg')
            safe_name = re.sub(r'[^a-zA-Z0-9._-]', '_', raw_name)
            content_type = body.get('contentType', 'image/jpeg')
            key = f"uploads/{uuid.uuid4().hex[:8]}-{safe_name}"
            upload_url = s3_client.generate_presigned_url(
                'put_object',
                Params={'Bucket': S3_BUCKET, 'Key': key, 'ContentType': content_type},
                ExpiresIn=300
            )
            public_url = f"https://{S3_BUCKET}.s3.ap-south-1.amazonaws.com/{key}"
            return respond(200, {'uploadUrl': upload_url, 'publicUrl': public_url})

        if action == 'create_pickup':
            raw_phone = body.get('donorPhone', '')
            digits = re.sub(r'\D', '', raw_phone)
            if len(digits) == 12 and digits.startswith('91'):
                digits = digits[2:]
            if not re.match(r'^[6-9]\d{9}$', digits) or len(set(digits)) == 1:
                return respond(400, {'error': 'Please enter a valid 10-digit Indian mobile number.'})
            raw_phone = body.get('donorPhone', '')
            digits = re.sub(r'\D', '', raw_phone)
            if len(digits) == 12 and digits.startswith('91'):
                digits = digits[2:]
            if not re.match(r'^[6-9]\d{9}$', digits) or len(set(digits)) == 1:
                return respond(400, {'error': 'Please enter a valid 10-digit Indian mobile number.'})
            pin = str(random.randint(1000, 9999))
            item = {
                'pickupId': 'pk-' + str(uuid.uuid4())[:6],
                'donorName': body.get('donorName', 'Donor'),
                'donorEmail': actor_email,
                'donorPhone': f'+91 {digits}',
                'area': body['area'],
                'fullAddress': body.get('fullAddress', ''),
                'itemsSummary': body['itemsSummary'],
                'blanketCount': int(body.get('blanketCount', 1)),
                'status': 'AVAILABLE',
                'claimedBy': '',
                'claimedByEmail': '',
                'targetShelter': '',
                'handoffPin': pin,
                'photoUrl': body.get('photoUrl', ''),
                'createdAt': int(time.time())
            }
            pickups_table.put_item(Item=item)
            return respond(200, {'message': f'Donation published! Your private Handoff PIN: {pin}'})

        if action == 'delete_pickup':
            res = pickups_table.get_item(Key={'pickupId': body['pickupId']})
            existing = res.get('Item')
            if not existing:
                return respond(404, {'error': 'Listing not found.'})
            if existing.get('donorEmail') and existing.get('donorEmail') != actor_email:
                return respond(403, {'error': 'Only the donor who created this listing can delete it.'})
            pickups_table.delete_item(Key={'pickupId': body['pickupId']})
            return respond(200, {'message': 'Your listing was removed.'})

        if action == 'claim_pickup':
            volunteer = body.get('volunteerName') or actor_email or 'Volunteer'
            try:
                res = pickups_table.update_item(
                    Key={'pickupId': body['pickupId']},
                    UpdateExpression="SET #s = :claimed, claimedBy = :vol, claimedByEmail = :vem",
                    ConditionExpression=Attr('status').eq('AVAILABLE') & Attr('donorEmail').ne(actor_email),
                    ExpressionAttributeNames={'#s': 'status'},
                    ExpressionAttributeValues={
                        ':claimed': 'CLAIMED',
                        ':vol': volunteer,
                        ':vem': actor_email
                    },
                    ReturnValues='ALL_NEW'
                )
                pin = res.get('Attributes', {}).get('handoffPin', '')
                return respond(200, {
                    'message': f'Pickup claimed! Address & Phone unlocked in My Deliveries (PIN: {pin}).',
                    'code': 'LOCK_ACQUIRED',
                    'handoffPin': pin
                })
            except Exception:
                return respond(409, {
                    'error': 'Unavailable or cannot claim your own listing.',
                    'code': 'LOCK_CONFLICT'
                })

        if action == 'deliver_pickup':
            pickup_id = body['pickupId']
            shelter_id = body['shelterId']
            try:
                res = pickups_table.update_item(
                    Key={'pickupId': pickup_id},
                    UpdateExpression="SET #s = :del, targetShelter = :sh",
                    ConditionExpression=Attr('status').eq('CLAIMED'),
                    ExpressionAttributeNames={'#s': 'status'},
                    ExpressionAttributeValues={':del': 'DELIVERED', ':sh': shelter_id},
                    ReturnValues='ALL_NEW'
                )
                qty = int(res['Attributes'].get('blanketCount', 1))
                shelters_table.update_item(
                    Key={'shelterId': shelter_id},
                    UpdateExpression="SET fulfilled = fulfilled + :q",
                    ExpressionAttributeValues={':q': qty}
                )
                return respond(200, {'message': f'Delivered {qty} units and updated shelter inventory.'})
            except Exception:
                return respond(409, {'error': 'Pickup must be CLAIMED before delivery.'})

        if action == 'create_shelter':
            needed = int(body.get('needed', 20))
            item = {
                'shelterId': 'sh-' + str(uuid.uuid4())[:6],
                'name': body['name'],
                'area': body['area'],
                'address': body.get('address', ''),
                'needed': needed,
                'fulfilled': 0,
                'urgency': body.get('urgency', 'HIGH'),
                'createdAt': int(time.time())
            }
            shelters_table.put_item(Item=item)
            return respond(200, {'message': 'Shelter registered.'})

        if action == 'update_shelter_need':
            shelters_table.update_item(
                Key={'shelterId': body['shelterId']},
                UpdateExpression="SET needed = :n, urgency = :u",
                ExpressionAttributeValues={':n': int(body['needed']), ':u': body.get('urgency', 'HIGH')}
            )
            return respond(200, {'message': 'Shelter need updated.'})

    return respond(400, {'error': 'Invalid request'})


