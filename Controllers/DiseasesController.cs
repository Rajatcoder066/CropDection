using CropDisease.Api.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CropDisease.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class DiseasesController(CropDiseaseDbContext dbContext) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll(CancellationToken cancellationToken)
    {
        var diseases = await dbContext.Diseases
            .OrderBy(disease => disease.DisplayName)
            .Select(disease => new
            {
                disease.Id,
                disease.Label,
                disease.DisplayName,
                disease.Overview,
                disease.Solution
            })
            .ToListAsync(cancellationToken);

        return Ok(diseases);
    }

    [HttpGet("{label}")]
    public async Task<IActionResult> GetByLabel(string label, CancellationToken cancellationToken)
    {
        var disease = await dbContext.Diseases.FirstOrDefaultAsync(item => item.Label == label, cancellationToken);
        return disease is null ? NotFound() : Ok(disease);
    }
}
