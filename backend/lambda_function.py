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

def seed_if_empty():
    shelters = shelters_table.scan().get('Items', [])
    if not shelters:
        default_shelters = [
            {'shelterId': 'sh-1', 'name': 'Kashmere Gate Night Shelter', 'area': 'North Delhi', 'needed': 40, 'fulfilled': 12, 'urgency': 'HIGH'},
            {'shelterId': 'sh-2', 'name': 'AIIMS Rain Basera #4', 'area': 'South Delhi', 'needed': 25, 'fulfilled': 15, 'urgency': 'MEDIUM'},
            {'shelterId': 'sh-3', 'name': 'Nizamuddin Winter Camp', 'area': 'Central Delhi', 'needed': 50, 'fulfilled': 10, 'urgency': 'CRITICAL'}
        ]
        for s in default_shelters:
            shelters_table.put_item(Item=s)
        shelters = default_shelters

    pickups = pickups_table.scan().get('Items', [])
    if not pickups:
        default_pickups = [
            {'pickupId': 'pk-101', 'donorName': 'Rohan Mehta', 'donorEmail': 'rohan@demo.in', 'area': 'Connaught Place', 'itemsSummary': '10 Heavy Woollen Blankets', 'blanketCount': 10, 'status': 'AVAILABLE', 'claimedBy': '', 'targetShelter': '', 'handoffPin': '4829', 'photoUrl': '', 'createdAt': int(time.time()) - 3600},
            {'pickupId': 'pk-102', 'donorName': 'Ananya Sharma', 'donorEmail': 'ananya@demo.in', 'area': 'Hauz Khas', 'itemsSummary': '6 Winter Jackets + 4 Blankets', 'blanketCount': 10, 'status': 'CLAIMED', 'claimedBy': 'vikram.vol@demo.in', 'targetShelter': '', 'handoffPin': '7314', 'photoUrl': '', 'createdAt': int(time.time()) - 1800}
        ]
        for p in default_pickups:
            pickups_table.put_item(Item=p)
        pickups = default_pickups
    return pickups, shelters

def lambda_handler(event, context):
    method = event.get('requestContext', {}).get('http', {}).get('method', 'GET')

    if method == 'GET':
        pickups, shelters = seed_if_empty()
        pickups.sort(key=lambda x: int(x.get('createdAt', 0)), reverse=True)
        return respond(200, {'pickups': pickups, 'shelters': shelters})

    if method == 'POST':
        body = json.loads(event.get('body') or '{}')
        action = body.get('action')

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
            pin = str(random.randint(1000, 9999))
            item = {
                'pickupId': 'pk-' + str(uuid.uuid4())[:6],
                'donorName': body.get('donorName', 'Anonymous Donor'),
                'donorEmail': body.get('userEmail', 'guest@blanketrun.in'),
                'area': body['area'],
                'itemsSummary': body['itemsSummary'],
                'blanketCount': int(body.get('blanketCount', 1)),
                'status': 'AVAILABLE',
                'claimedBy': '',
                'targetShelter': '',
                'handoffPin': pin,
                'photoUrl': body.get('photoUrl', ''),
                'createdAt': int(time.time())
            }
            pickups_table.put_item(Item=item)
            return respond(200, {'message': f'Donation listed on AWS (Handoff PIN: {pin})', 'item': item})

        if action == 'claim_pickup':
            volunteer = body.get('volunteerName') or body.get('userEmail') or 'Volunteer'
            try:
                res = pickups_table.update_item(
                    Key={'pickupId': body['pickupId']},
                    UpdateExpression="SET #s = :claimed, claimedBy = :vol",
                    ConditionExpression=Attr('status').eq('AVAILABLE'),
                    ExpressionAttributeNames={'#s': 'status'},
                    ExpressionAttributeValues={':claimed': 'CLAIMED', ':vol': volunteer},
                    ReturnValues='ALL_NEW'
                )
                pin = res.get('Attributes', {}).get('handoffPin', '1234')
                return respond(200, {
                    'message': f'Locked & claimed by {volunteer}! (PIN: {pin})',
                    'code': 'LOCK_ACQUIRED',
                    'handoffPin': pin
                })
            except Exception:
                return respond(409, {
                    'error': 'ConditionalCheckFailedException: Already claimed by another volunteer!',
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
                return respond(200, {'message': f'Delivered {qty} items & updated shelter inventory!'})
            except Exception:
                return respond(409, {'error': 'Pickup must be CLAIMED before delivery.'})

        if action == 'update_shelter_need':
            shelters_table.update_item(
                Key={'shelterId': body['shelterId']},
                UpdateExpression="SET needed = :n, urgency = :u",
                ExpressionAttributeValues={':n': int(body['needed']), ':u': body.get('urgency', 'HIGH')}
            )
            return respond(200, {'message': 'Shelter requirement updated mid-route!'})

    return respond(400, {'error': 'Invalid request'})
