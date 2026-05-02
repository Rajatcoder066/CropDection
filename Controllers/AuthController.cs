using System.ComponentModel.DataAnnotations;
using System.Security.Cryptography;
using CropDisease.Api.Data;
using CropDisease.Api.Models;
using CropDisease.Api.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CropDisease.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class AuthController(
    CropDiseaseDbContext dbContext,
    IPasswordHasher passwordHasher,
    IJwtTokenService jwtTokenService,
    IEmailSender emailSender) : ControllerBase
{
    [HttpPost("register")]
    public async Task<IActionResult> Register(RegisterRequest request, CancellationToken cancellationToken)
    {
        var email = request.Email.Trim();
        var normalizedEmail = NormalizeEmail(email);
        var exists = await dbContext.Users.AnyAsync(user => user.NormalizedEmail == normalizedEmail, cancellationToken);
        if (exists)
        {
            return Conflict(new { message = "An account already exists for this email." });
        }

        var user = new AppUser
        {
            FullName = request.FullName.Trim(),
            Email = email,
            NormalizedEmail = normalizedEmail,
            PasswordHash = passwordHasher.Hash(request.Password)
        };

        dbContext.Users.Add(user);
        await dbContext.SaveChangesAsync(cancellationToken);

        return Ok(ToAuthResponse(user, jwtTokenService.CreateToken(user)));
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginRequest request, CancellationToken cancellationToken)
    {
        var normalizedEmail = NormalizeEmail(request.Email);
        var user = await dbContext.Users.FirstOrDefaultAsync(item => item.NormalizedEmail == normalizedEmail, cancellationToken);
        if (user is null || !passwordHasher.Verify(request.Password, user.PasswordHash))
        {
            return Unauthorized(new { message = "Invalid email or password." });
        }

        return Ok(ToAuthResponse(user, jwtTokenService.CreateToken(user)));
    }

    [HttpPost("password/forgot")]
    public async Task<IActionResult> ForgotPassword(ForgotPasswordRequest request, CancellationToken cancellationToken)
    {
        var normalizedEmail = NormalizeEmail(request.Email);
        var user = await dbContext.Users.FirstOrDefaultAsync(item => item.NormalizedEmail == normalizedEmail, cancellationToken);
        if (user is null)
        {
            return Ok(new { message = "If that email exists, an OTP has been sent." });
        }

        var otp = RandomNumberGenerator.GetInt32(100000, 1000000).ToString();
        var resetOtp = new PasswordResetOtp
        {
            UserId = user.Id,
            OtpHash = passwordHasher.Hash(otp),
            ExpiresAt = DateTimeOffset.UtcNow.AddMinutes(10)
        };

        dbContext.PasswordResetOtps.Add(resetOtp);
        await dbContext.SaveChangesAsync(cancellationToken);
        await emailSender.SendPasswordResetOtpAsync(user.Email, user.FullName, otp, cancellationToken);

        return Ok(new { message = "If that email exists, an OTP has been sent." });
    }

    [HttpPost("password/verify-otp")]
    public async Task<IActionResult> VerifyPasswordResetOtp(VerifyOtpRequest request, CancellationToken cancellationToken)
    {
        var otp = await FindActiveOtpAsync(request.Email, request.Otp, cancellationToken);
        if (otp is null)
        {
            return BadRequest(new { message = "Invalid or expired OTP." });
        }

        otp.VerifiedAt = DateTimeOffset.UtcNow;
        await dbContext.SaveChangesAsync(cancellationToken);

        return Ok(new { message = "OTP verified." });
    }

    [HttpPost("password/reset")]
    public async Task<IActionResult> ResetPassword(ResetPasswordRequest request, CancellationToken cancellationToken)
    {
        var otp = await FindActiveOtpAsync(request.Email, request.Otp, cancellationToken);
        if (otp?.User is null)
        {
            return BadRequest(new { message = "Invalid or expired OTP." });
        }

        otp.User.PasswordHash = passwordHasher.Hash(request.NewPassword);
        otp.VerifiedAt ??= DateTimeOffset.UtcNow;
        otp.UsedAt = DateTimeOffset.UtcNow;
        await dbContext.SaveChangesAsync(cancellationToken);

        return Ok(new { message = "Password reset successfully." });
    }

    private async Task<PasswordResetOtp?> FindActiveOtpAsync(string email, string otp, CancellationToken cancellationToken)
    {
        var normalizedEmail = NormalizeEmail(email);
        var now = DateTimeOffset.UtcNow;
        var candidates = await dbContext.PasswordResetOtps
            .Include(item => item.User)
            .Where(item => item.User != null
                && item.User.NormalizedEmail == normalizedEmail
                && item.UsedAt == null
                && item.ExpiresAt >= now)
            .OrderByDescending(item => item.CreatedAt)
            .Take(5)
            .ToListAsync(cancellationToken);

        return candidates.FirstOrDefault(item => passwordHasher.Verify(otp, item.OtpHash));
    }

    private static string NormalizeEmail(string email) => email.Trim().ToUpperInvariant();

    private static object ToAuthResponse(AppUser user, string token) => new
    {
        Token = token,
        User = new
        {
            user.Id,
            user.FullName,
            user.Email
        }
    };

    public sealed record RegisterRequest(
        [Required, MaxLength(120)] string FullName,
        [Required, EmailAddress, MaxLength(256)] string Email,
        [Required, MinLength(8), MaxLength(120)] string Password);

    public sealed record LoginRequest(
        [Required, EmailAddress, MaxLength(256)] string Email,
        [Required, MaxLength(120)] string Password);

    public sealed record ForgotPasswordRequest(
        [Required, EmailAddress, MaxLength(256)] string Email);

    public sealed record VerifyOtpRequest(
        [Required, EmailAddress, MaxLength(256)] string Email,
        [Required, RegularExpression(@"^\d{6}$")] string Otp);

    public sealed record ResetPasswordRequest(
        [Required, EmailAddress, MaxLength(256)] string Email,
        [Required, RegularExpression(@"^\d{6}$")] string Otp,
        [Required, MinLength(8), MaxLength(120)] string NewPassword);
}
