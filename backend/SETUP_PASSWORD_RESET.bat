@echo off
echo ========================================
echo Password Reset System Setup
echo ========================================
echo.

echo Step 1: Creating MongoDB indexes...
python setup_reset_tokens_indexes.py
echo.

echo Step 2: Testing password reset system...
echo.
echo NOTE: You'll need to:
echo   1. Have the backend server running
echo   2. Have a test user account
echo   3. Check logs for reset tokens
echo.

set /p run_tests="Run tests now? (y/n): "
if /i "%run_tests%"=="y" (
    python test_password_reset.py
)

echo.
echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo Next steps:
echo   1. Configure email service (optional)
echo   2. Update frontend to use new endpoints
echo   3. Test in production environment
echo.
echo See PASSWORD_RESET_GUIDE.md for details
echo.

pause
