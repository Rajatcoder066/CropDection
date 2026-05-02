using System.ComponentModel.DataAnnotations;

namespace CropDisease.Api.Models;

public sealed class Disease
{
    public int Id { get; set; }

    [MaxLength(160)]
    public required string Label { get; set; }

    [MaxLength(180)]
    public required string DisplayName { get; set; }

    [MaxLength(2000)]
    public string Overview { get; set; } = string.Empty;

    [MaxLength(2000)]
    public string Solution { get; set; } = string.Empty;

    public ICollection<PredictionRecord> Predictions { get; set; } = [];
}
