using System.Net;
using System.Net.Mail;
using CropDisease.Api.Options;
using Microsoft.Extensions.Options;

namespace CropDisease.Api.Services;

public sealed class SmtpEmailSender(
    IOptions<SmtpOptions> options,
    ILogger<SmtpEmailSender> logger) : IEmailSender
{
    private readonly SmtpOptions _options = options.Value;

    public async Task SendPasswordResetOtpAsync(string email, string fullName, string otp, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(_options.Host))
        {
            logger.LogInformation("Password reset OTP for {Email}: {Otp}", email, otp);
            return;
        }

        using var message = new MailMessage
        {
            From = new MailAddress(_options.FromEmail, _options.FromName),
            Subject = "Your password reset OTP",
            Body = $"Hi {fullName},\n\nYour password reset OTP is {otp}. It expires in 10 minutes.\n\nIf you did not request this, ignore this email."
        };
        message.To.Add(email);

        using var client = new SmtpClient(_options.Host, _options.Port)
        {
            EnableSsl = _options.EnableSsl
        };

        if (!string.IsNullOrWhiteSpace(_options.UserName))
        {
            client.Credentials = new NetworkCredential(_options.UserName, _options.Password);
        }

        await client.SendMailAsync(message, cancellationToken);
    }
}
