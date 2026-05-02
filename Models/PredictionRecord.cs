using System.ComponentModel.DataAnnotations;

namespace CropDisease.Api.Models;

public sealed class PredictionRecord
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid UserId { get; set; }

    public AppUser? User { get; set; }

    public Guid UploadedImageId { get; set; }

    public UploadedImage? UploadedImage { get; set; }

    public int? DiseaseId { get; set; }

    public Disease? Disease { get; set; }

    [MaxLength(160)]
    public required string PredictedLabel { get; set; }

    public float Confidence { get; set; }

    [MaxLength(120)]
    public required string ModelName { get; set; }

    public string ScoresJson { get; set; } = "{}";

    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
}
