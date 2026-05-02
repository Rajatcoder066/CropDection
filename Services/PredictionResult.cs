namespace CropDisease.Api.Services;

public sealed record PredictionResult(
    string Label,
    float Confidence,
    IReadOnlyDictionary<string, float> Scores,
    string ModelName);
