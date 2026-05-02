using CropDisease.Api.Models;

namespace CropDisease.Api.Services;

public interface IDiseaseCareService
{
    Task<Disease?> FindByLabelAsync(string label, CancellationToken cancellationToken);
}
