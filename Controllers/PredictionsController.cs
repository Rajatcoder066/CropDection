using System.Text.Json;
using CropDisease.Api.Data;
using CropDisease.Api.Models;
using CropDisease.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CropDisease.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/[controller]")]
public sealed class PredictionsController(
    CropDiseaseDbContext dbContext,
    IImageStorageService imageStorageService,
    IDiseaseCareService diseaseCareService,
    IModelPredictionService predictionService) : ControllerBase
{
    [HttpPost]
    [Consumes("multipart/form-data")]
    [RequestSizeLimit(10 * 1024 * 1024)]
    public async Task<IActionResult> Predict(IFormFile image, CancellationToken cancellationToken)
    {
        var userId = this.GetUserId();

        if (image is null)
        {
            return BadRequest(new { message = "Upload an image file using the form field name 'image'." });
        }

        UploadedImage storedImage;
        try
        {
            storedImage = await imageStorageService.StoreAsync(image, userId, cancellationToken);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }

        PredictionResult result;
        await using (var stream = new MemoryStream(storedImage.Content))
        {
            try
            {
                result = await predictionService.PredictAsync(stream, cancellationToken);
            }
            catch (FileNotFoundException ex)
            {
                return StatusCode(StatusCodes.Status503ServiceUnavailable, new { message = ex.Message });
            }
        }

        var disease = await diseaseCareService.FindByLabelAsync(result.Label, cancellationToken);
        var record = new PredictionRecord
        {
            UserId = userId,
            UploadedImageId = storedImage.Id,
            DiseaseId = disease?.Id,
            PredictedLabel = result.Label,
            Confidence = result.Confidence,
            ModelName = result.ModelName,
            ScoresJson = JsonSerializer.Serialize(result.Scores)
        };

        dbContext.PredictionRecords.Add(record);
        await dbContext.SaveChangesAsync(cancellationToken);

        return CreatedAtAction(nameof(GetById), new { id = record.Id }, ToResponse(record, disease, Request));
    }

    [HttpGet("my")]
    public async Task<IActionResult> GetMine(CancellationToken cancellationToken)
    {
        var userId = this.GetUserId();
        var records = await dbContext.PredictionRecords
            .Include(prediction => prediction.Disease)
            .Include(prediction => prediction.UploadedImage)
            .Where(prediction => prediction.UserId == userId)
            .OrderByDescending(prediction => prediction.CreatedAt)
            .ToListAsync(cancellationToken);

        return Ok(records.Select(record => ToResponse(record, record.Disease, Request)));
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken cancellationToken)
    {
        var userId = this.GetUserId();
        var record = await dbContext.PredictionRecords
            .Include(prediction => prediction.Disease)
            .Include(prediction => prediction.UploadedImage)
            .FirstOrDefaultAsync(prediction => prediction.Id == id && prediction.UserId == userId, cancellationToken);

        return record is null ? NotFound() : Ok(ToResponse(record, record.Disease, Request));
    }

    [HttpGet("{id:guid}/image")]
    public async Task<IActionResult> GetImage(Guid id, CancellationToken cancellationToken)
    {
        var userId = this.GetUserId();
        var image = await dbContext.UploadedImages.FirstOrDefaultAsync(item => item.Id == id && item.UserId == userId, cancellationToken);
        return image is null ? NotFound() : File(image.Content, image.ContentType, image.OriginalFileName);
    }

    private static object ToResponse(PredictionRecord record, Disease? disease, HttpRequest request) => new
    {
        record.Id,
        record.UploadedImageId,
        ImageUrl = $"{request.Scheme}://{request.Host}/api/predictions/{record.UploadedImageId}/image",
        record.PredictedLabel,
        record.Confidence,
        record.ModelName,
        record.CreatedAt,
        Disease = disease is null
            ? null
            : new
            {
                disease.Label,
                disease.DisplayName,
                disease.Overview,
                disease.Solution
            }
    };
}
