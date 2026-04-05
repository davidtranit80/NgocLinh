"""
Notifications module for sending emails and SMS
"""
import os
from django.core.mail import send_mail
from twilio.rest import Client


class EmailNotificationService:
    """Service for sending email notifications"""
    
    @staticmethod
    def send_booking_confirmation(guest, booking):
        """Send booking confirmation email"""
        subject = f"Booking Confirmation - {booking.confirmation_number}"
        
        if guest.language_preference == 'vi':
            message = f"""
Xin chào {guest.name},

Đơn đặt phòng của bạn đã được xác nhận!

Mã xác nhận: {booking.confirmation_number}
Ngày nhận phòng: {booking.check_in_date}
Ngày trả phòng: {booking.check_out_date}
Số lượng phòng: {booking.room_count}
Tổng giá: {booking.total_price} {booking.currency}

Cảm ơn bạn đã chọn chúng tôi!
            """
        else:
            message = f"""
Hello {guest.name},

Your booking has been confirmed!

Confirmation Number: {booking.confirmation_number}
Check-in Date: {booking.check_in_date}
Check-out Date: {booking.check_out_date}
Number of Rooms: {booking.room_count}
Total Price: {booking.total_price} {booking.currency}

Thank you for choosing us!
            """
        
        try:
            send_mail(subject, message, os.getenv('DEFAULT_FROM_EMAIL'), [guest.email])
            return True
        except Exception as e:
            print(f"Error sending email: {e}")
            return False
    
    @staticmethod
    def send_admin_alert(subject, message, admin_emails):
        """Send alert email to admin"""
        try:
            send_mail(subject, message, os.getenv('DEFAULT_FROM_EMAIL'), admin_emails)
            return True
        except Exception as e:
            print(f"Error sending admin alert: {e}")
            return False


class SMSNotificationService:
    """Service for sending SMS notifications via Twilio"""
    
    @staticmethod
    def send_booking_confirmation(guest_phone, guest_name, booking):
        """Send booking confirmation SMS"""
        account_sid = os.getenv('TWILIO_ACCOUNT_SID')
        auth_token = os.getenv('TWILIO_AUTH_TOKEN')
        from_number = os.getenv('TWILIO_PHONE_NUMBER')
        
        if not all([account_sid, auth_token, from_number]):
            print("Twilio credentials not configured")
            return False
        
        client = Client(account_sid, auth_token)
        
        if guest_name and 'vi' in guest_name.lower():
            message_body = f"Xin chào! Đơn đặt phòng {booking.confirmation_number} của bạn đã được xác nhận. Cảm ơn!"
        else:
            message_body = f"Hello! Your booking {booking.confirmation_number} has been confirmed. Thank you!"
        
        try:
            client.messages.create(
                body=message_body,
                from_=from_number,
                to=guest_phone
            )
            return True
        except Exception as e:
            print(f"Error sending SMS: {e}")
            return False
    
    @staticmethod
    def send_admin_alert(admin_phone, message):
        """Send alert SMS to admin"""
        account_sid = os.getenv('TWILIO_ACCOUNT_SID')
        auth_token = os.getenv('TWILIO_AUTH_TOKEN')
        from_number = os.getenv('TWILIO_PHONE_NUMBER')
        
        if not all([account_sid, auth_token, from_number]):
            return False
        
        client = Client(account_sid, auth_token)
        
        try:
            client.messages.create(
                body=message,
                from_=from_number,
                to=admin_phone
            )
            return True
        except Exception as e:
            print(f"Error sending SMS to admin: {e}")
            return False
