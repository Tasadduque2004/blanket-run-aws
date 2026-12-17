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

def lambda_handler(event, context):
    method = event.get('requestContext', {}).get('http', {}).get('method', 'GET')

    if method == 'GET':
        pickups = pickups_table.scan().get('Items', [])
        shelters = shelters_table.scan().get('Items', [])
        pickups.sort(key=lambda x: int(x.get('createdAt', 0)), reverse=True)
        shelters.sort(key=lambda x: int(x.get('createdAt', 0)), reverse=True)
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
                'donorName': body.get('donorName', 'Donor'),
                'donorEmail': body.get('userEmail', ''),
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
            return respond(200, {'message': f'Donation listed (Handoff PIN: {pin})', 'item': item})

        if action == 'delete_pickup':
            pickups_table.delete_item(Key={'pickupId': body['pickupId']})
            return respond(200, {'message': 'Listing removed.'})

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
                pin = res.get('Attributes', {}).get('handoffPin', '')
                return respond(200, {
                    'message': f'Claimed by {volunteer} (PIN: {pin})',
                    'code': 'LOCK_ACQUIRED',
                    'handoffPin': pin
                })
            except Exception:
                return respond(409, {
                    'error': 'ConditionalCheckFailedException: Already claimed by another volunteer.',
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
                return respond(200, {'message': f'Delivered {qty} units and updated shelter stock.'})
            except Exception:
                return respond(409, {'error': 'Pickup must be CLAIMED before delivery.'})

        if action == 'create_shelter':
            needed = int(body.get('needed', 20))
            item = {
                'shelterId': 'sh-' + str(uuid.uuid4())[:6],
                'name': body['name'],
                'area': body['area'],
                'needed': needed,
                'fulfilled': 0,
                'urgency': body.get('urgency', 'HIGH'),
                'createdAt': int(time.time())
            }
            shelters_table.put_item(Item=item)
            return respond(200, {'message': 'Shelter registered.', 'item': item})

        if action == 'update_shelter_need':
            shelters_table.update_item(
                Key={'shelterId': body['shelterId']},
                UpdateExpression="SET needed = :n, urgency = :u",
                ExpressionAttributeValues={':n': int(body['needed']), ':u': body.get('urgency', 'HIGH')}
            )
            return respond(200, {'message': 'Shelter need updated.'})

    return respond(400, {'error': 'Invalid request'})
