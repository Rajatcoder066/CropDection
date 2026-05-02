namespace CropDisease.Api.Services;

public interface IEmailSender
{
    Task SendPasswordResetOtpAsync(string email, string fullName, string otp, CancellationToken cancellationToken);
}
