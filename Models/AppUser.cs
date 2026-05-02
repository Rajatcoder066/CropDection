using System.ComponentModel.DataAnnotations;

namespace CropDisease.Api.Models;

public sealed class AppUser
{
    public Guid Id { get; set; } = Guid.NewGuid();

    [MaxLength(120)]
    public required string FullName { get; set; }

    [MaxLength(256)]
    public required string Email { get; set; }

    [MaxLength(256)]
    public required string NormalizedEmail { get; set; }

    [MaxLength(512)]
    public required string PasswordHash { get; set; }

    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;

    public ICollection<UploadedImage> UploadedImages { get; set; } = [];

    public ICollection<PredictionRecord> Predictions { get; set; } = [];

    public ICollection<PasswordResetOtp> PasswordResetOtps { get; set; } = [];
}
