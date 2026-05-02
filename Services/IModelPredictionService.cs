namespace CropDisease.Api.Services;

public interface IModelPredictionService
{
    Task<PredictionResult> PredictAsync(Stream imageStream, CancellationToken cancellationToken);
}
