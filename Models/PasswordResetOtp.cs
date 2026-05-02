using System.ComponentModel.DataAnnotations;

namespace CropDisease.Api.Models;

public sealed class PasswordResetOtp
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid UserId { get; set; }

    public AppUser? User { get; set; }

    [MaxLength(512)]
    public required string OtpHash { get; set; }

    public DateTimeOffset ExpiresAt { get; set; }

    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;

    public DateTimeOffset? VerifiedAt { get; set; }

    public DateTimeOffset? UsedAt { get; set; }
}
