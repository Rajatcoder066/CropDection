using CropDisease.Api.Data;
using CropDisease.Api.Models;
using CropDisease.Api.Options;
using Microsoft.Extensions.Options;

namespace CropDisease.Api.Services;

public sealed class SqlImageStorageService(
    CropDiseaseDbContext dbContext,
    IOptions<UploadOptions> options) : IImageStorageService
{
    private readonly UploadOptions _options = options.Value;

    public async Task<UploadedImage> StoreAsync(IFormFile file, Guid userId, CancellationToken cancellationToken)
    {
        if (file.Length == 0)
        {
            throw new InvalidOperationException("The uploaded image is empty.");
        }

        if (file.Length > _options.MaxBytes)
        {
            throw new InvalidOperationException($"The uploaded image is larger than {_options.MaxBytes} bytes.");
        }

        if (!_options.AllowedContentTypes.Contains(file.ContentType, StringComparer.OrdinalIgnoreCase))
        {
            throw new InvalidOperationException($"Unsupported image type '{file.ContentType}'.");
        }

        await using var stream = file.OpenReadStream();
        using var memory = new MemoryStream();
        await stream.CopyToAsync(memory, cancellationToken);

        var image = new UploadedImage
        {
            UserId = userId,
            OriginalFileName = Path.GetFileName(file.FileName),
            ContentType = file.ContentType,
            Length = file.Length,
            Content = memory.ToArray()
        };

        dbContext.UploadedImages.Add(image);
        await dbContext.SaveChangesAsync(cancellationToken);

        return image;
    }
}
