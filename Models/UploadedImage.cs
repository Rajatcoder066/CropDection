using System.ComponentModel.DataAnnotations;

namespace CropDisease.Api.Models;

public sealed class UploadedImage
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid UserId { get; set; }

    public AppUser? User { get; set; }

    [MaxLength(260)]
    public required string OriginalFileName { get; set; }

    [MaxLength(120)]
    public required string ContentType { get; set; }

    public long Length { get; set; }

    public byte[] Content { get; set; } = [];

    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;

    public PredictionRecord? Prediction { get; set; }
}
