import json
import uuid
import time
import random
import re
import urllib.request
from decimal import Decimal
import boto3
from botocore.config import Config
from boto3.dynamodb.conditions import Attr

dynamodb = boto3.resource('dynamodb', region_name='ap-south-1')
pickups_table = dynamodb.Table('BlanketPickups')
shelters_table = dynamodb.Table('ShelterNeeds')

S3_BUCKET = 'blanket-run-media-971950499429'
S3_PREFIX = f"https://{S3_BUCKET}.s3.ap-south-1.amazonaws.com/uploads/"
FIREBASE_API_KEY = "AIzaSyB_BSpATItoC8SLfmhMXj-xMMWp6mgyIA0"
ALLOWED_MIME_TYPES = {'image/jpeg', 'image/png', 'image/webp'}
MAX_ACTIVE_CLAIMS = 3
MAX_OTP_ATTEMPTS = 5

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
        'headers': {
            'Content-Type': 'application/json',
            'X-Content-Type-Options': 'nosniff',
            'Cache-Control': 'no-store'
        },
        'body': json.dumps(data, cls=DecimalEncoder)
    }

def clean_text(val, max_len=160):
    s = str(val or '').strip()
    s = re.sub(r'[<>]', '', s)
    return s[:max_len]

def verify_firebase_token(event):
    headers = {k.lower(): v for k, v in (event.get('headers') or {}).items()}
    auth_header = headers.get('authorization', '')
    if not auth_header.startswith('Bearer '):
        return None
    id_token = auth_header[7:].strip()
    if not id_token or len(id_token) < 20:
        return None

    url = f"https://identitytoolkit.googleapis.com/v1/accounts:lookup?key={FIREBASE_API_KEY}"
    req = urllib.request.Request(
        url,
        data=json.dumps({'idToken': id_token}).encode('utf-8'),
        headers={'Content-Type': 'application/json'},
        method='POST'
    )
    try:
        with urllib.request.urlopen(req, timeout=5) as resp:
            payload = json.loads(resp.read().decode('utf-8'))
            users = payload.get('users') or []
            if not users:
                return None
            u = users[0]
            if not u.get('email') or not u.get('emailVerified', False):
                return None
            return {
                'email': u['email'].strip().lower(),
                'name': clean_text(u.get('displayName') or u['email'].split('@')[0], 60)
            }
    except Exception:
        return None

def sanitize_pickup(item, viewer_email):
    donor_email = item.get('donorEmail', '')
    claimer_email = item.get('claimedByEmail', '')
    is_owner = bool(viewer_email and donor_email == viewer_email)
    is_claimer = bool(viewer_email and claimer_email == viewer_email)
    status = item.get('status', 'AVAILABLE')

    show_private = is_owner or (is_claimer and status in ('CLAIMED', 'DELIVERED'))

    return {
        'pickupId': item.get('pickupId'),
        'area': item.get('area'),
        'fullAddress': item.get('fullAddress', '') if show_private else '',
        'lat': item.get('lat', '') if show_private else '',
        'lng': item.get('lng', '') if show_private else '',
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
        'deliveryPhotoUrl': item.get('deliveryPhotoUrl', '') if show_private else '',
        'createdAt': item.get('createdAt', 0),
        'handoffPin': item.get('handoffPin', '') if is_owner else '',
        'isOwner': is_owner,
        'isClaimer': is_claimer
    }

def lambda_handler(event, context):
    method = event.get('requestContext', {}).get('http', {}).get('method', 'GET')
    verified_user = verify_firebase_token(event)

    if method == 'GET':
        viewer_email = verified_user['email'] if verified_user else ''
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
        if not verified_user:
            return respond(401, {'error': 'Unauthorized: Valid verified Firebase token required.'})

        body = json.loads(event.get('body') or '{}')
        action = body.get('action')
        actor_email = verified_user['email']
        actor_name = verified_user['name']

        if action == 'get_upload_url':
            content_type = (body.get('contentType') or 'image/jpeg').lower()
            if content_type not in ALLOWED_MIME_TYPES:
                return respond(400, {'error': 'Security block: Only JPEG, PNG, or WEBP images are allowed.'})
            raw_name = body.get('fileName', 'photo.jpg')
            safe_name = re.sub(r'[^a-zA-Z0-9._-]', '_', raw_name)[:60]
            key = f"uploads/{uuid.uuid4().hex[:8]}-{safe_name}"
            upload_url = s3_client.generate_presigned_url(
                'put_object',
                Params={'Bucket': S3_BUCKET, 'Key': key, 'ContentType': content_type},
                ExpiresIn=180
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

            area = clean_text(body.get('area'), 100)
            full_address = clean_text(body.get('fullAddress'), 250)
            items_summary = clean_text(body.get('itemsSummary'), 120)
            if not area or not full_address or not items_summary:
                return respond(400, {'error': 'Area, full address, and items description are required.'})

            qty = int(body.get('blanketCount', 1))
            if qty < 1 or qty > 1000:
                return respond(400, {'error': 'Unit count must be between 1 and 1000.'})

            photo_url = str(body.get('photoUrl', '')).strip()
            if photo_url and not photo_url.startswith(S3_PREFIX):
                return respond(400, {'error': 'Invalid photo URL source.'})

            pin = str(random.randint(1000, 9999))
            item = {
                'pickupId': 'pk-' + str(uuid.uuid4())[:6],
                'donorName': actor_name,
                'donorEmail': actor_email,
                'donorPhone': f'+91 {digits}',
                'area': area,
                'fullAddress': full_address,
                'lat': clean_text(body.get('lat'), 25),
                'lng': clean_text(body.get('lng'), 25),
                'itemsSummary': items_summary,
                'blanketCount': qty,
                'status': 'AVAILABLE',
                'claimedBy': '',
                'claimedByEmail': '',
                'targetShelter': '',
                'handoffPin': pin,
                'otpAttempts': 0,
                'photoUrl': photo_url,
                'deliveryPhotoUrl': '',
                'createdAt': int(time.time())
            }
            pickups_table.put_item(Item=item)
            return respond(200, {'message': f'Donation published! Your private OTP PIN: {pin}'})

        if action == 'delete_pickup':
            res = pickups_table.get_item(Key={'pickupId': body['pickupId']})
            existing = res.get('Item')
            if not existing:
                return respond(404, {'error': 'Listing not found.'})
            if existing.get('donorEmail') != actor_email:
                return respond(403, {'error': 'Forbidden: Only the creator can delete this listing.'})
            pickups_table.delete_item(Key={'pickupId': body['pickupId']})
            return respond(200, {'message': 'Your listing was removed.'})

        if action == 'claim_pickup':
            # Address-harvesting protection: limit active un-delivered claims per volunteer
            active_claims = pickups_table.scan(
                FilterExpression=Attr('status').eq('CLAIMED') & Attr('claimedByEmail').eq(actor_email),
                Select='COUNT'
            ).get('Count', 0)
            if active_claims >= MAX_ACTIVE_CLAIMS:
                return respond(429, {'error': f'Security limit: Deliver your {MAX_ACTIVE_CLAIMS} active pickups before claiming more.'})

            vol_label = clean_text(body.get('volunteerLabel') or actor_name, 60)
            try:
                pickups_table.update_item(
                    Key={'pickupId': body['pickupId']},
                    UpdateExpression="SET #s = :claimed, claimedBy = :vol, claimedByEmail = :vem",
                    ConditionExpression=Attr('status').eq('AVAILABLE') & Attr('donorEmail').ne(actor_email),
                    ExpressionAttributeNames={'#s': 'status'},
                    ExpressionAttributeValues={
                        ':claimed': 'CLAIMED',
                        ':vol': vol_label,
                        ':vem': actor_email
                    }
                )
                return respond(200, {
                    'message': f'Pickup claimed by {vol_label}! Ask the donor for their 4-digit OTP PIN at handoff.',
                    'code': 'LOCK_ACQUIRED'
                })
            except Exception:
                return respond(409, {
                    'error': 'Unavailable or cannot claim your own listing.',
                    'code': 'LOCK_CONFLICT'
                })

        if action == 'deliver_pickup':
            pickup_id = body['pickupId']
            shelter_id = body['shelterId']
            entered_pin = str(body.get('handoffPin', '')).strip()
            delivery_photo = str(body.get('deliveryPhotoUrl', '')).strip()
            if delivery_photo and not delivery_photo.startswith(S3_PREFIX):
                return respond(400, {'error': 'Invalid delivery photo URL source.'})

            existing_res = pickups_table.get_item(Key={'pickupId': pickup_id})
            existing = existing_res.get('Item')
            if not existing:
                return respond(404, {'error': 'Pickup not found.'})
            if existing.get('claimedByEmail') != actor_email:
                return respond(403, {'error': 'Only the assigned volunteer can complete this delivery.'})

            attempts = int(existing.get('otpAttempts', 0))
            if attempts >= MAX_OTP_ATTEMPTS:
                return respond(429, {'error': 'OTP locked after 5 failed attempts! Contact donor to confirm.'})

            expected_pin = str(existing.get('handoffPin', '')).strip()
            if expected_pin and entered_pin != expected_pin:
                pickups_table.update_item(
                    Key={'pickupId': pickup_id},
                    UpdateExpression="SET otpAttempts = if_not_exists(otpAttempts, :z) + :one",
                    ExpressionAttributeValues={':z': 0, ':one': 1}
                )
                left = MAX_OTP_ATTEMPTS - (attempts + 1)
                return respond(403, {'error': f'Invalid 4-digit OTP PIN! ({left} attempts remaining)'})

            try:
                res = pickups_table.update_item(
                    Key={'pickupId': pickup_id},
                    UpdateExpression="SET #s = :del, targetShelter = :sh, deliveryPhotoUrl = :dp, deliveredAt = :dt",
                    ConditionExpression=Attr('status').eq('CLAIMED') & Attr('claimedByEmail').eq(actor_email),
                    ExpressionAttributeNames={'#s': 'status'},
                    ExpressionAttributeValues={
                        ':del': 'DELIVERED',
                        ':sh': shelter_id,
                        ':dp': delivery_photo,
                        ':dt': int(time.time())
                    },
                    ReturnValues='ALL_NEW'
                )
                qty = int(res['Attributes'].get('blanketCount', 1))
                shelters_table.update_item(
                    Key={'shelterId': shelter_id},
                    UpdateExpression="SET fulfilled = fulfilled + :q",
                    ExpressionAttributeValues={':q': qty}
                )
                return respond(200, {'message': f'OTP Verified! Delivered {qty} units and updated shelter inventory.'})
            except Exception:
                return respond(409, {'error': 'Pickup must be CLAIMED by you before delivery.'})

        if action == 'create_shelter':
            needed = int(body.get('needed', 20))
            if needed < 1 or needed > 5000:
                return respond(400, {'error': 'Shelter need must be between 1 and 5000.'})
            item = {
                'shelterId': 'sh-' + str(uuid.uuid4())[:6],
                'name': clean_text(body.get('name'), 100),
                'area': clean_text(body.get('area'), 100),
                'address': clean_text(body.get('address'), 250),
                'lat': clean_text(body.get('lat'), 25),
                'lng': clean_text(body.get('lng'), 25),
                'needed': needed,
                'fulfilled': 0,
                'urgency': clean_text(body.get('urgency', 'HIGH'), 20),
                'createdBy': actor_email,
                'createdAt': int(time.time())
            }
            shelters_table.put_item(Item=item)
            return respond(200, {'message': 'Shelter registered.'})

        if action == 'update_shelter_need':
            needed = int(body.get('needed', 1))
            if needed < 1 or needed > 5000:
                return respond(400, {'error': 'Shelter need must be between 1 and 5000.'})
            shelters_table.update_item(
                Key={'shelterId': body['shelterId']},
                UpdateExpression="SET needed = :n, urgency = :u",
                ExpressionAttributeValues={':n': needed, ':u': clean_text(body.get('urgency', 'HIGH'), 20)}
            )
            return respond(200, {'message': 'Shelter need updated.'})

    return respond(400, {'error': 'Invalid request'})
