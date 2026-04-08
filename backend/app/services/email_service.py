from typing import Optional
import logging

logger = logging.getLogger(__name__)

class EmailService:
    """Email service for sending password reset emails"""
    
    def __init__(self):
        # In production, configure with actual email service (SendGrid, AWS SES, etc.)
        self.configured = False
    
    async def send_password_reset_email(
        self, 
        email: str, 
        reset_token: str, 
        reset_url: str
    ) -> bool:
        """
        Send password reset email to user
        
        Args:
            email: User's email address
            reset_token: Password reset token
            reset_url: Full URL for password reset
            
        Returns:
            bool: True if email sent successfully
        """
        try:
            # For development: Log the reset link
            logger.info(f"Password reset requested for: {email}")
            logger.info(f"Reset URL: {reset_url}")
            logger.info(f"Reset Token: {reset_token}")
            
            # TODO: In production, integrate with actual email service
            # Example with SendGrid:
            # from sendgrid import SendGridAPIClient
            # from sendgrid.helpers.mail import Mail
            # 
            # message = Mail(
            #     from_email='noreply@civa.com',
            #     to_emails=email,
            #     subject='Reset Your CIVA Password',
            #     html_content=self._get_email_template(reset_url)
            # )
            # sg = SendGridAPIClient(os.environ.get('SENDGRID_API_KEY'))
            # response = sg.send(message)
            
            print(f"\n{'='*60}")
            print(f"📧 PASSWORD RESET EMAIL")
            print(f"{'='*60}")
            print(f"To: {email}")
            print(f"Subject: Reset Your CIVA Password")
            print(f"\nReset Link: {reset_url}")
            print(f"\nToken: {reset_token}")
            print(f"{'='*60}\n")
            
            return True
            
        except Exception as e:
            logger.error(f"Failed to send password reset email: {str(e)}")
            return False
    
    def _get_email_template(self, reset_url: str) -> str:
        """Get HTML email template for password reset"""
        return f"""
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
                .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
                .header {{ background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                          color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }}
                .content {{ background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }}
                .button {{ display: inline-block; padding: 15px 30px; background: #667eea; 
                          color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }}
                .footer {{ text-align: center; margin-top: 20px; color: #666; font-size: 12px; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>🔐 Reset Your Password</h1>
                </div>
                <div class="content">
                    <p>Hello,</p>
                    <p>We received a request to reset your password for your CIVA account.</p>
                    <p>Click the button below to reset your password:</p>
                    <p style="text-align: center;">
                        <a href="{reset_url}" class="button">Reset Password</a>
                    </p>
                    <p>Or copy and paste this link into your browser:</p>
                    <p style="word-break: break-all; background: #fff; padding: 10px; border-radius: 5px;">
                        {reset_url}
                    </p>
                    <p><strong>This link will expire in 1 hour.</strong></p>
                    <p>If you didn't request this password reset, please ignore this email or contact support if you have concerns.</p>
                    <p>Best regards,<br>The CIVA Team</p>
                </div>
                <div class="footer">
                    <p>© 2024 CIVA Platform. All rights reserved.</p>
                    <p>This is an automated email. Please do not reply.</p>
                </div>
            </div>
        </body>
        </html>
        """

email_service = EmailService()
