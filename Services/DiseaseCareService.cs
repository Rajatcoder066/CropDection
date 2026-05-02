using CropDisease.Api.Data;
using CropDisease.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace CropDisease.Api.Services;

public sealed class DiseaseCareService(CropDiseaseDbContext dbContext) : IDiseaseCareService
{
    public Task<Disease?> FindByLabelAsync(string label, CancellationToken cancellationToken) =>
        dbContext.Diseases.FirstOrDefaultAsync(disease => disease.Label == label, cancellationToken);
}
